import type { LucideIcon } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import type { VideoData } from "./types";

export type Icon = LucideIcon | ComponentType<SVGProps<SVGSVGElement>>;
export type LinkData = { href: string; label: string };

/** A service: its card on the home page and /services, and its own page. The services are in content/services.ts. */
export type Service = {
  /** The last part of the address: /services/<slug> */
  slug: string;
  title: string;
  /** One or two words, for the tiles */
  name: string;
  /** For the WhatsApp message: "I would like clips from my <recordings>." */
  recordings: string;
  /** The title in search results */
  searchTitle: string;
  /** One line for cards and menus */
  text: string;
  icon: Icon;
  /** A finished vertical clip */
  media: VideoData;
  /** For search results */
  description: string;
  headline: string;
  intro: string;
  /** What we take care of: a title and one line */
  points: [title: string, text: string][];
  /** The kinds of recordings that fit */
  sources: [Icon, string][];
  questions: [question: string, answer: string][];
};
