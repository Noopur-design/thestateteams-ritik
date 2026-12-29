import { expect, test } from "vitest";
import { posts } from "@/content/blog";
import { defaults, withChanges } from "@/lib/cms/defaults";
import { blocksOf, deadLinks, minutesOf, shownPosts, slugOf } from "@/lib/cms/posts";
import { usesByVideo, withOther } from "@/lib/cms/uses";
import type { Post, SiteDoc } from "@/lib/cms/types";

test("the address comes from the title", () => {
  expect(slugOf("  Which moments make good clips? ")).toBe("which-moments-make-good-clips");
  expect(slugOf("Café & Müller: 10 % more")).toBe("cafe-muller-10-more");
  expect(slugOf("क्लिप क्या है")).toBe("");
  expect(slugOf("a ".repeat(100))).toMatch(/^[a-z0-9-]{1,80}$/);
});

test("a typed text becomes paragraphs, headings and lists", () => {
  expect(blocksOf("One\ntwo\n\n## A **bold** title\n- first\n- [prices](/pricing) here\nAnd on.")).toEqual([
    { type: "p", children: ["One two"] },
    { type: "h2", children: ["A ", { text: "bold", bold: true }, " title"] },
    {
      type: "ul",
      items: [[{ type: "text", children: ["first"] }], [{ type: "text", children: [{ href: "/pricing", children: ["prices"] }, " here"] }]],
    },
    { type: "p", children: ["And on."] },
  ]);
  expect(blocksOf("")).toEqual([]);
  // Nothing of it is ever read as HTML
  expect(blocksOf("<script>alert(1)</script>")).toEqual([{ type: "p", children: ["<script>alert(1)</script>"] }]);
});

test("a link is completed, and one that leads nowhere is no link", () => {
  const hrefs = (body: string) =>
    blocksOf(body)
      .flatMap((block) => (block.type === "p" ? block.children : []))
      .map((part) => (typeof part === "object" && "href" in part ? part.href : part));
  expect(hrefs("[a](www.example.com/x?y=1)")).toEqual(["https://www.example.com/x?y=1"]);
  expect(hrefs("[a](youtube.com/@clipbomber)")).toEqual(["https://youtube.com/@clipbomber"]);
  expect(hrefs("[a](name@example.com)")).toEqual(["mailto:name@example.com"]);
  expect(hrefs("[a](+918368119569)")).toEqual(["tel:+918368119569"]);
  for (const href of ["/pricing?plan=50", "#top", "https://example.com", "http://example.com", "mailto:a@b.co", "tel:+911"])
    expect(hrefs(`[a](${href})`)).toEqual([href]);
  for (const bad of ["pricing", "javascript:alert.call", "data:text/html,x", "//example.com", "/\\example.com", "https:"])
    expect(hrefs(`[words](${bad})`), bad).toEqual(["words"]);
  expect(deadLinks("[a](pricing) [b](/prices) [c](/pricing/) [d](/pricing?plan=50#x) [e](example.com) [f](/) [g](/assets/a.jpg)", ["/", "/pricing"])).toEqual([
    "pricing",
    "/prices",
  ]);
});

test("links and bold words can stand inside each other", () => {
  const [block] = blocksOf("**See [our prices](/pricing)** and [**this**](https://en.wikipedia.org/wiki/Clip_(film)).");
  expect(block).toEqual({
    type: "p",
    children: [
      { text: "See ", bold: true },
      { href: "/pricing", children: [{ text: "our prices", bold: true }] },
      " and ",
      { href: "https://en.wikipedia.org/wiki/Clip_(film)", children: [{ text: "this", bold: true }] },
      ".",
    ],
  });
  // What only looks like a link is named as well
  expect(deadLinks("**[a](/prices)** [b](https://example.com/my file) [c](", ["/"])).toEqual(["/prices", "[b](https://example.com/my file)", "[c]("]);
});

test("the newest article comes first, and hidden ones stay away", () => {
  const post = (id: string, date: string, isHidden?: boolean): Post => ({ id, slug: id, title: id, description: "", date, mediaId: null, body: "", isHidden });
  expect(shownPosts({ posts: [post("a", "2026-01-01"), post("b", "2026-03-01"), post("c", "2026-02-01", true)] }).map(({ id }) => id)).toEqual(["b", "a"]);
  expect(minutesOf("word ".repeat(1000))).toBe(5);
});

test("the articles that come with the site are complete, and their links and clips exist", () => {
  const pages = ["/pricing", "/portfolio", "/how-it-works", "/get-in-touch", "/services", ...defaults.services.map(({ slug }) => `/services/${slug}`)];
  for (const { slug, title, description, body, mediaId } of posts) {
    expect(slug).toBe(slugOf(slug));
    expect(description.length, title).toBeGreaterThan(70);
    expect(description.length, title).toBeLessThanOrEqual(160);
    expect(
      defaults.media.some(({ id }) => id === mediaId),
      title,
    ).toBe(true);
    for (const [, href] of body.matchAll(/\]\(([^)]+)\)/g)) expect(pages, title).toContain(href);
  }
  expect(posts.every(({ isAddressFixed }) => isAddressFixed)).toBe(true);
  // Every clip shows once in the list
  expect(new Set(posts.map(({ mediaId }) => mediaId)).size).toBe(posts.length);
});

test("a video that is deleted leaves no trace in an article", () => {
  const id = posts[0].mediaId!;
  expect(usesByVideo(defaults).get(id)).toContainEqual(expect.objectContaining({ page: "blog", label: posts[0].title }));
  expect(withOther(defaults, [id], null).posts[0].mediaId).toBeNull();
  expect(withOther(defaults, [id], "clip-podcast").posts[0].mediaId).toBe("clip-podcast");
});

test("what was saved before a new detail existed is completed", () => {
  // From before there were opening hours: an empty email address meant that there was none yet
  const { hours: _hours, ...contact } = { ...defaults.contact, phone: "+91 1", email: "", address: "" };
  expect(withChanges({ contact } as never).contact).toEqual({ ...defaults.contact, phone: "+91 1" });
  expect(withChanges({ contact: { ...contact, whatsapp: "" } } as never).contact.whatsapp).toBe("");
  // Since then it is empty because somebody wants it so
  expect(withChanges({ contact: { ...defaults.contact, email: "" } }).contact.email).toBe("");
  const { "about.top": _new, ...places }: SiteDoc["places"] = { ...defaults.places, "how.top": null };
  expect(withChanges({ places }).places).toMatchObject({ "about.top": defaults.places["about.top"], "how.top": null });
});

test("an article without a title still has a name in the lists of the panel", () => {
  const site = withChanges({ posts: [{ ...posts[0], title: " " }] });
  expect(usesByVideo(site).get(posts[0].mediaId!)).toContainEqual(expect.objectContaining({ label: "Article without a title" }));
});
