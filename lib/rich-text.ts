import type { VideoData } from "./types";

/** Text inside a paragraph, heading or list item */
export type Inline =
  | string
  | { text: string; bold?: boolean; italic?: boolean; code?: boolean }
  | { href: string; children: Inline[]; newTab?: boolean }
  | { br: true };

/** One part of an article, product update or legal page. Images are file names in public/images. */
export type Block =
  | { type: "p" | "h2" | "h3" | "h4"; children: Inline[] }
  | { type: "text"; children: Inline[] }
  | { type: "ul"; items: Block[][] }
  | { type: "ol"; items: Block[][]; start?: number; marker?: "a" | "i" }
  /** A plain table has no lines and no box around it */
  | { type: "table"; rows: Inline[][][]; hasHeader?: boolean; isPlain?: boolean }
  | { type: "quote"; children: Block[] }
  | { type: "callout"; quote: string; name: string; role: string; photo?: { file: string; alt?: string } }
  | { type: "facts"; items: { label: string; text: string }[] }
  | { type: "image"; image: string; alt?: string }
  | { type: "inlineVideo"; video: VideoData }
  | { type: "videoPlayer"; video: VideoData; autoplay?: false }
  | { type: "youtube"; id: string }
  | { type: "hr" };

/** The words without the formatting */
export const plainText = (children: Inline[]): string =>
  children
    .map((child) => {
      if (typeof child === "string") return child;
      if ("br" in child) return " ";
      return "href" in child ? plainText(child.children) : child.text;
    })
    .join("");
