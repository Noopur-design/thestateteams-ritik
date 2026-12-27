import { expect, test } from "vitest";
import { firstBusiness } from "@/lib/admin/first-workspace";
import { isSame, type SiteKey } from "@/lib/admin/site-state";
import { defaults } from "@/lib/cms/defaults";
import { businessSchema, changesSchema, siteSchemas } from "@/lib/server/data/schemas";

const isFine = (key: SiteKey, value: unknown) => siteSchemas[key].safeParse(value).success;

test("the first version of every part passes, and comes out as it went in", () => {
  expect(Object.keys(siteSchemas).sort()).toEqual(Object.keys(defaults).sort());
  for (const key of Object.keys(defaults) as SiteKey[]) expect([key, isSame(siteSchemas[key].parse(defaults[key]), defaults[key])]).toEqual([key, true]);
  expect(isSame(businessSchema.parse(firstBusiness()), firstBusiness())).toBe(true);
});

test("links and files lead only where they may", () => {
  const banner = (href: string) => ({ ...defaults.switches, banner: { isOn: true, text: "Hi", label: "", href } });
  for (const href of ["", "/pricing", "https://example.com/a?b=c", "mailto:a@example.com", "tel:+910000000000"])
    expect([href, isFine("switches", banner(href))]).toEqual([href, true]);
  for (const href of ["javascript:alert(1)", "//evil.test", "/\\evil.test", "http://example.com", "data:text/html,x", "https://a b", 'https://a.test/"onclick'])
    expect([href, isFine("switches", banner(href))]).toEqual([href, false]);

  const media = (part: object) => [{ ...defaults.media[0], ...part }];
  for (const src of ["/assets/clips/a.mp4", "/files/a1b2.mp4", "https://store.example.com/a.mp4"])
    expect([src, isFine("media", media({ src }))]).toEqual([src, true]);
  for (const src of ["local:123", "/assets/../secret", "/api/v1/site", "http://example.com/a.mp4", "blob:https://a.test/1", ""])
    expect([src, isFine("media", media({ src }))]).toEqual([src, false]);
  expect(isFine("media", media({ poster: "local:123" }))).toBe(false);
  expect(isFine("media", media({ kind: "youtube", src: "dQw4w9WgXcQ" }))).toBe(true);
  expect(isFine("media", media({ kind: "youtube", src: "https://evil.test/embed" }))).toBe(false);
});

test("nothing strange gets in", () => {
  expect(isFine("contact", { ...defaults.contact, isOwner: true })).toBe(false);
  expect(isFine("description", "x".repeat(501))).toBe(false);
  expect(isFine("description", "a\u0000b")).toBe(false);
  expect(isFine("heroWords", Array(41).fill("a"))).toBe(false);
  expect(isFine("helpful", [{ ...defaults.helpful[0], icon: "constructor" }])).toBe(false);
  const send = (operation: object) => changesSchema.safeParse({ operations: [{ note: "", ...operation }], versions: {} }).success;
  expect(send({ type: "site.set", key: "name", value: "New" })).toBe(true);
  expect(send({ type: "site.set", key: "name", value: 5 })).toBe(false);
  expect(send({ type: "site.set", key: "__proto__", value: "New" })).toBe(false);
  expect(send({ type: "users.delete", id: "1" })).toBe(false);
  expect(changesSchema.safeParse({ operations: [], versions: {} }).success).toBe(false);
});
