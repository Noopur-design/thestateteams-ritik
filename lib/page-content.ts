import type { IconName } from "./icons";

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
  icon: IconName;
  /** The id of the portfolio category that shows this kind of video */
  category: string;
  /** For search results */
  description: string;
  headline: string;
  intro: string;
  /** What we take care of: a title and one line */
  points: [title: string, text: string][];
  /** The kinds of recordings that fit */
  sources: [icon: IconName, label: string][];
  questions: [question: string, answer: string][];
  /** Left out of the site, together with its page */
  isHidden?: boolean;
};
