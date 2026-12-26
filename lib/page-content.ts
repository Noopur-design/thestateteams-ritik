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
  /** A finished vertical clip, and two more moments of it */
  media: { sample: VideoData; stills: ImageData[] };
  /** How they are arranged on its card and page, see components/sections/ServicePicture.tsx */
  layout: "fan" | "pair" | "peek";
  /** Behind them */
  color: string;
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
