import type { Block, Inline } from "@/lib/rich-text";
import type { Post, SiteDoc } from "./types";

/** An address out of a title: "Which moments make good clips?" becomes "which-moments-make-good-clips" */
export const slugOf = (title: string) =>
  title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 80)
    .replace(/^-+|-+$/g, "");

/** How many characters fit into an article */
export const postLimits = { title: 300, description: 1000, body: 40_000 };

/** What visitors see, the newest first. Of the same day, the one that stands first in the list. */
export const shownPosts = ({ posts }: Pick<SiteDoc, "posts">) => posts.filter(({ isHidden }) => !isHidden).sort((a, b) => b.date.localeCompare(a.date));

/** How long it takes to read, in minutes */
export const minutesOf = (body: string) => Math.max(1, Math.round(body.split(/\s+/).length / 200));

/** "29 December 2026" */
export const longDate = (day: string) => new Date(day).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" });

/** Without the text itself. Every page carries the list of posts with it, but only the page of a post shows its text. */
export const withoutBodies = <T extends { posts?: Post[] }>(site: T): T =>
  site.posts ? { ...site, posts: site.posts.map((post) => ({ ...post, body: "" })) } : site;

/** Where a typed link leads: "www.example.com" and "name@example.com" are completed, and what is no address leads nowhere */
function addressOf(typed: string) {
  if (/^(\/(?![/\\])|#\w|https?:\/\/\w|mailto:\S+@|tel:\+?\d)/i.test(typed)) return typed;
  if (/^[^\s@/:]+@[\w-]+(\.[\w-]+)*\.[a-z]{2,}$/i.test(typed)) return `mailto:${typed}`;
  if (/^[\w-]+(\.[\w-]+)*\.[a-z]{2,}([/?#]\S*)?$/i.test(typed)) return `https://${typed}`;
  if (/^\+?\d[\d-]{6,}$/.test(typed)) return `tel:${typed}`;
  return undefined;
}

/** An address may have a pair of brackets in it, like many of Wikipedia */
const MARKS = /\[([^\][]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)|\*\*([^*]+)\*\*/g;

/** The addresses in a text that lead nowhere, as they were typed. `pages` are the addresses of this site. */
export function deadLinks(body: string, pages: string[]) {
  const typed: string[] = [];
  /** Takes the links out, also those between ** and **, and leaves what only looks like one */
  const without = (text: string): string =>
    text.replace(MARKS, (_all, _words, address?: string, bold?: string) => {
      if (address) typed.push(address);
      return bold ? without(bold) : "";
    });
  const rest = without(body);
  const broken = [...rest.matchAll(/\[[^\][\n]*\]\([^)\n]{0,80}\)?/g)].map(([text]) => text);
  const dead = typed.filter((address) => {
    const href = addressOf(address);
    return !href || (href.startsWith("/") && !/^\/(assets|files)\//.test(href) && !pages.includes(href.split(/[?#]/)[0].replace(/(.)\/$/, "$1")));
  });
  return [...dead, ...broken];
}

const inBold = (part: Inline): Inline =>
  typeof part === "string" ? { text: part, bold: true } : "href" in part ? { ...part, children: part.children.map(inBold) } : { ...part, bold: true };

/** [words](/address) and **bold words**, and one inside the other */
function inline(text: string): Inline[] {
  const parts: Inline[] = [];
  let at = 0;
  for (const found of text.matchAll(MARKS)) {
    if (found.index > at) parts.push(text.slice(at, found.index));
    const href = found[2] && addressOf(found[2]);
    const inside = inline(found[1] ?? found[3]);
    if (href) parts.push({ href, children: inside });
    else parts.push(...(found[1] ? inside : inside.map(inBold)));
    at = found.index + found[0].length;
  }
  if (at < text.length) parts.push(text.slice(at));
  return parts;
}

/** The text of a post as it is typed: an empty line ends a paragraph, "## " starts a heading and "- " a line of a list */
export function blocksOf(body: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  const finish = () => {
    if (paragraph.length) blocks.push({ type: "p", children: inline(paragraph.join(" ")) });
    paragraph = [];
  };
  for (const raw of body.split("\n")) {
    const line = raw.trim();
    const heading = /^##+\s+(.+)$/.exec(line);
    const entry = /^[-•]\s+(.+)$/.exec(line);
    if (!line || heading || entry) finish();
    if (heading) blocks.push({ type: "h2", children: inline(heading[1]) });
    else if (entry) {
      const item: Block[] = [{ type: "text", children: inline(entry[1]) }];
      const last = blocks.at(-1);
      if (last?.type === "ul") last.items.push(item);
      else blocks.push({ type: "ul", items: [item] });
    } else if (line) paragraph.push(line);
  }
  finish();
  return blocks;
}
