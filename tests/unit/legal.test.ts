import { expect, test } from "vitest";
import { privacy, refunds, terms } from "@/content/legal";
import { defaults } from "@/lib/cms/defaults";
import type { SiteDoc } from "@/lib/cms/types";
import type { Block, Inline } from "@/lib/rich-text";

const facts = (site: Partial<SiteDoc> = {}) => ({ site: { ...defaults, ...site }, isStored: false, isForwarded: false, hasLogs: false });
const inlines = (blocks: Block[]): Inline[] =>
  blocks.flatMap((block) => (block.type === "ul" || block.type === "ol" ? block.items.flatMap(inlines) : "children" in block ? block.children : []));
const links = (blocks: Block[]) => inlines(blocks).flatMap((part) => (typeof part === "object" && "href" in part ? part.href : []));
const words = (blocks: Block[]) => JSON.stringify(blocks);

test("every legal page says how to reach us, with links", () => {
  for (const page of [privacy, terms, refunds]) {
    const found = links(page.body(facts()));
    expect(found).toContain("mailto:clipbomber@gmail.com");
    expect(found).toContain("tel:+918368119569");
    expect(found.some((href) => href.startsWith("https://wa.me/918368119569?"))).toBe(true);
  }
  const contact = { phone: "", whatsapp: "", email: "", address: "", hours: "" };
  expect(links(refunds.body(facts({ contact })))).toEqual(["/get-in-touch"]);
  expect(links(refunds.body(facts({ contact: { ...contact, email: "a@example.com" } })))).toEqual(["mailto:a@example.com"]);
});

test("the privacy policy names YouTube only if a page shows a video from there", () => {
  expect(words(privacy.body(facts()))).not.toContain("YouTube");
  const video = { ...defaults.media[0], kind: "youtube" as const };
  expect(words(privacy.body(facts({ media: [video] })))).toContain("YouTube (Google)");
});
