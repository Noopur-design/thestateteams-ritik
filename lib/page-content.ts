import type { LucideIcon } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import type { VideoData } from "./types";

/** The shape of the files in content/products and content/solutions. Images are file names in public/images. */

export type Icon = LucideIcon | ComponentType<SVGProps<SVGSVGElement>>;
export type LinkData = { href: string; label: string };
/** One paragraph, or several */
export type Text = string | string[];
export type MediaContent = { image?: string; alt?: string; video?: VideoData };

export type Feature = MediaContent & {
  title: string;
  text: string;
  button?: LinkData;
  badge?: string;
  isDark?: boolean;
  /** Takes the whole row, with the text next to the picture */
  isWide?: boolean;
};

export type Section =
  | { type: "features"; title: string; /** Shape of the pictures. 4 / 3 by default. */ ratio?: string; items: Feature[] }
  | { type: "abilities"; title: string; items: { icon: Icon; text: string; /** Behind the icon */ image?: string; isLight?: boolean }[] }
  | ({ type: "mediaText"; title: string; eyebrow?: string; mediaSide: "left" | "right"; text: Text; button?: LinkData } & MediaContent)
  | { type: "testimonials"; /** Names from content/testimonials.json. Leave out for the default ones. */ ids?: string[]; button?: LinkData }
  | { type: "makeItTogether"; text: string }
  | { type: "questions"; title: string; items: { question: string; answer: Text }[] }
  | { type: "video"; video: VideoData }
  | { type: "customerStory"; /** An article in content/articles */ slug: string }
  | { type: "logos"; title: string; /** Names from content/logos.json */ ids: string[] };

export type PageContent = {
  meta: { title: string; description: string };
  hero: MediaContent & {
    /** Industry pages use their own name as the title */
    title?: string;
    intro: Text;
    /** Another crop for phones */
    mobileImage?: string;
  };
  /** Everything below the hero, from top to bottom */
  sections: Section[];
};

type Item = {
  slug: string;
  title: string;
  text: string;
  icon: Icon;
  /** On the list page */
  image?: string;
  page: PageContent;
};

export type Product = Item & { /** On the product cards */ cardImage: string; isNew?: boolean };
export type Solution = Item & { kind: "useCase" | "industry"; /** In the list of related solutions */ thumbnail: string };

/** The items before and after this one. The last is followed by the first. */
export function neighboursOf<T extends { slug: string }>(items: T[], slug: string) {
  const index = items.findIndex((item) => item.slug === slug);
  return { prev: items.at(index - 1)!, next: items[(index + 1) % items.length] };
}

export const paragraphs = (text: Text) => [text].flat();
