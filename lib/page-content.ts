import type { LucideIcon } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import type { ImageData, VideoData } from "./types";

export type Icon = LucideIcon | ComponentType<SVGProps<SVGSVGElement>>;
export type LinkData = { href: string; label: string };

/** A service: its card on the home page and /services, and its own page. The services are in content/services.ts. */
export type Service = {
  /** The last part of the address: /services/<slug> */
  slug: string;
  title: string;
  /** One or two words, for the tiles */
  name: string;
  /** One line for cards and menus */
  text: string;
  icon: Icon;
  /** A finished vertical clip */
  media: { sample: VideoData };
  /** How the clip and one or two stills are arranged on its card and page, see components/sections/ServicePicture.tsx */
  picture: { layout: "fan" | "pair" | "peek" | "wide"; stills: ImageData[] };
  /** Behind the sample clip */
  color: string;
  /** Whether text on that color has to be white */
  isDark?: boolean;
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
