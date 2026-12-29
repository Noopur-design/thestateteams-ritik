import { afterAll, beforeEach, expect, test, vi } from "vitest";
import { GET as offline } from "@/app/offline/route";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { StructuredData } from "@/components/layout/StructuredData";
import { privacy } from "@/content/legal";
import { site as company } from "@/content/site";
import { defaults } from "@/lib/cms/defaults";
import type { SiteDoc } from "@/lib/cms/types";
import { pageMetadata } from "@/lib/metadata";
import { forEveryPage, getPublished, getSite, refreshSite } from "@/lib/server/site/published";
import { organization } from "@/lib/structured-data";
import { closeDb, db, sql } from "../helpers";
import { revalidateTag } from "./next";

vi.mock("next/cache", async () => (await import("./next")).nextCache);

const publish = (parts: Partial<SiteDoc>, state = "live") =>
  Promise.all(
    Object.entries(parts).map(([key, value]) => db.run(sql`insert into site_parts (state, key, value) values (${state}, ${key}, ${JSON.stringify(value)})`)),
  );
beforeEach(async () => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  await db.run(sql`delete from site_parts`);
});
afterAll(closeDb);

test("visitors get what was published, never the draft", async () => {
  expect(await getPublished()).toEqual({});
  await publish({ name: "Published" });
  await publish({ name: "Draft", description: "Draft" }, "draft");
  expect(await getPublished()).toEqual({ name: "Published" });
  expect(await getSite()).toMatchObject({ name: "Published", description: defaults.description });
});

test("without a database there is nothing, and nobody asks one", async () => {
  vi.stubEnv("DATABASE_URL", "");
  const rows = vi.spyOn(db, "rows");
  expect(await getPublished()).toBeNull();
  expect(rows).not.toHaveBeenCalled();
});

test("while the database does not answer, visitors see the last known state", async () => {
  await publish({ name: "Known" });
  await getPublished();
  vi.spyOn(db, "rows").mockRejectedValue(new Error("down"));
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  expect(await getPublished()).toEqual({ name: "Known" });
  expect(log).toHaveBeenCalledOnce();
});

test("pages do not carry what they do not show", async () => {
  const video = { ...defaults.media[0], id: "unused", title: "Not published yet" };
  const [first, second] = defaults.portfolio;
  await publish({
    media: [...defaults.media, video],
    portfolio: [first, { ...second, isHidden: true }],
    reviews: [{ id: "1", quote: "Hidden words", name: "", role: "", isHidden: true }],
    posts: [defaults.posts[0], { ...defaults.posts[1], body: "Hidden words", isHidden: true }],
    services: defaults.services.map((service, i) => (i ? service : { ...service, text: "Hidden words", isHidden: true })),
  });
  const parts = (await getPublished())!;
  expect(parts.posts!.map(({ id }) => id)).toEqual([defaults.posts[0].id]);
  // The text of an article goes only to its own page
  expect(parts.posts![0].body).toContain("clip");
  expect(forEveryPage(parts)!.posts![0].body).toBe("");
  expect(parts.portfolio).toEqual([first]);
  expect(parts.reviews).toEqual([]);
  expect(parts.media!.map(({ id }) => id)).toContain(first.mediaId);
  expect(JSON.stringify(parts)).not.toMatch(/Not published yet|Hidden words/);
});

test("publishing empties the cache at once, and outside of a request it does no harm", () => {
  refreshSite();
  expect(revalidateTag).toHaveBeenCalledWith("site", { expire: 0 });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  revalidateTag.mockImplementationOnce(() => {
    throw new Error("no request");
  });
  expect(refreshSite).not.toThrow();
});

test("search engines follow the switch in the panel, and never hear of hidden services", async () => {
  vi.spyOn(company, "url", "get").mockReturnValue("https://clipbomber.example");
  expect(await sitemap()).toEqual([]);
  expect((await robots()).sitemap).toBeUndefined();

  const [hidden, shown] = defaults.services;
  await publish({ isSearchable: true, services: [{ ...hidden, isHidden: true }, shown] });
  const pages = (await sitemap()).map(({ url }) => new URL(url).pathname);
  expect(pages).toContain(`/services/${shown.slug}`);
  expect(pages).not.toContain(`/services/${hidden.slug}`);
  expect(pages).toEqual(expect.arrayContaining(["/about", "/blog", `/blog/${defaults.posts[0].slug}`, "/faq", "/privacy", "/terms", "/refund-policy"]));
  expect((await robots()).sitemap).toBe("https://clipbomber.example/sitemap.xml");
});

test("titles and descriptions come from the panel", () => {
  const site = { ...defaults, name: "Other Name", seo: { ...defaults.seo, "/pricing": { title: "New title", description: "New words" } } };
  expect(pageMetadata(site, "/pricing")).toMatchObject({ title: "New title | Other Name", description: "New words", robots: { index: false, follow: false } });
  expect(pageMetadata({ ...site, isSearchable: true }, "/pricing").robots).toEqual({ index: true, follow: true });
  expect(pageMetadata({ ...site, isSearchable: true }, "/pricing", undefined, false).robots).toEqual({ index: false, follow: true });
});

test("no text from the panel can leave the structured data", () => {
  vi.spyOn(company, "url", "get").mockReturnValue("https://clipbomber.example");
  const evil = "</script><script>alert(1)</script>";
  const element = StructuredData({ facts: [() => organization({ ...defaults, name: evil })] });
  const html: string = element!.props.dangerouslySetInnerHTML.__html;
  expect(html).not.toContain("<");
  expect(JSON.parse(html)["@graph"][0].name).toBe(evil);
});

test("the offline page answers with 503 and shows texts as texts", async () => {
  const evil = `"><img src=x onerror=alert(1)>`;
  await publish({
    name: evil,
    contact: { phone: evil, whatsapp: evil, email: "", address: "", hours: "" },
    switches: { ...defaults.switches, isOffline: true, offlineTitle: `Back *${evil}*`, offlineText: evil },
  });
  const response = await offline();
  expect(response.status).toBe(503);
  expect(Number(response.headers.get("retry-after"))).toBeGreaterThan(0);
  expect(response.headers.get("cache-control")).toBe("no-store");
  const html = await response.text();
  expect(html).not.toContain("<img");
  expect(html).toContain("<mark>&quot;&gt;&lt;img src=x onerror=alert(1)&gt;</mark>");
});

test("the privacy page says what happens to an enquiry", () => {
  const text = (isStored: boolean, isForwarded = false, contact = defaults.contact, hasLogs = false) =>
    JSON.stringify(privacy.body({ site: { ...defaults, contact }, isStored, isForwarded, hasLogs }));
  expect(text(false)).toContain("Nothing is stored on this site");
  expect(text(false)).not.toMatch(/90 days|our own database/);
  expect(text(true)).toMatch(/our own database.*90 days.*Digital Personal Data Protection Act/);
  expect(text(true)).not.toContain("Nothing is stored");
  expect(text(true)).toMatch(/Backups can hold a copy/);
  expect(text(true)).not.toContain("gets a copy");
  expect(text(true, true)).toContain("gets a copy");
  expect(text(true)).not.toContain("180 days");
  expect(text(true, false, defaults.contact, true)).toMatch(/your IP address. Our server keeps this for 180 days/);
  expect(text(false, true, { phone: "", whatsapp: "", email: "", address: "", hours: "" })).toMatch(/your email address and phone number.*gets a copy/);
});
