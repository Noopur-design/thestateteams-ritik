import type { LucideIcon } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import type { ImageData, VideoData } from "./types";

/** The shape of the service pages in content/services.ts, and of the parts they share with other pages */

export type Icon = LucideIcon | ComponentType<SVGProps<SVGSVGElement>>;
export type LinkData = { href: string; label: string };
/** One paragraph, or several */
export type Text = string | string[];
export type MediaContent = { image?: ImageData; video?: VideoData };

export type Feature = MediaContent & {
  title: string;
  text: string;
  button?: LinkData;
  isDark?: boolean;
  /** Takes the whole row, with the text next to the picture */
  isWide?: boolean;
};

export type Section =
  | { type: "features"; title: string; /** Shape of the pictures. 4 / 3 by default. */ ratio?: string; items: Feature[] }
  | { type: "abilities"; title: string; items: { icon: Icon; text: string }[] }
  | ({
      type: "mediaText";
      title: string;
      eyebrow?: string;
      mediaSide: "left" | "right";
      text: Text;
      button?: LinkData;
      /** Shows a vertical clip in full, on a tile of this color */
      tile?: string;
    } & MediaContent)
  | { type: "questions"; title: string; items: { question: string; answer: Text }[] };

export type Service = {
  /** The last part of the address: /services/<slug> */
  slug: string;
  title: string;
  /** One line for cards and menus */
  text: string;
  /** Who it is for, on the home page */
  audience: string;
  icon: Icon;
  /** For cards and the menu */
  cover: ImageData;
  page: {
    meta: { title: string; description: string };
    hero: MediaContent & { title: string; intro: Text };
    /** Everything below the hero, from top to bottom */
    sections: Section[];
  };
};

/** The items before and after this one. The last is followed by the first. */
export function neighboursOf<T extends { slug: string }>(items: T[], slug: string) {
  const index = items.findIndex((item) => item.slug === slug);
  return { prev: items.at(index - 1)!, next: items[(index + 1) % items.length] };
}

export const paragraphs = (text: Text) => [text].flat();
