import type { IconName } from "@/lib/icons";
import type { Service } from "@/lib/page-content";

/** Something in the library: a video file, a YouTube video or a picture */
export type MediaItem = {
  id: string;
  title: string;
  /** What it shows, for search engines and people who cannot see it */
  alt?: string;
  kind: "file" | "youtube" | "image";
  /** An address, "local:<id>" for a file that is kept in this browser, or the id of a YouTube video */
  src: string;
  /** The thumbnail: an address or "local:<id>" */
  poster?: string;
  width: number;
  height: number;
  /** In seconds */
  duration?: number;
  /** In bytes */
  size?: number;
  hasSound?: boolean;
  tags: string[];
  addedAt: string;
  /** Came with the site, or was added in the panel */
  origin: "site" | "upload";
};

/** The id of a video in the library, or null for "no video here" */
export type VideoRef = string | null;

export type Category = {
  /** In the address: /portfolio?category=<id> */
  id: string;
  name: string;
  /** For the WhatsApp message: "I would like clips from my <recordings>." */
  recordings: string;
};

export type PortfolioItem = { id: string; mediaId: string; category: string; isHidden?: boolean };
export type ReelItem = { id: string; mediaId: string; href: string; label: string };
/** An extra row of clips that can be switched on for any page */
export type ClipRow = { title: string; mediaIds: string[] };

export type Step = { title: string; text: string; full: string };
export type IconText = { icon: IconName; title: string; text: string };
export type StyleItem = { id: string; name: string; text: string };

/** A question. With `auto`, the answer is worked out from the prices, so it is always right. */
export type Question = { question: string; answer: string; auto?: "speeds" | "monthly" | "extras" | "cost" | "trial" };

export type Plan = {
  clips: number;
  /** For the slower and for the faster delivery */
  days: [number, number];
  /** Rupees per clip, for the slower and for the faster delivery */
  prices: [number, number];
  bestFor: string;
  pace: string;
  isRecommended?: boolean;
};

/** A few clips for a small price, paid once, so that new clients can see our work before they choose a plan */
export type Trial = {
  isOn: boolean;
  clips: number;
  /** Rupees for all of them together */
  price: number;
  days: number;
  /** Next to the delivery time */
  note: string;
  bestFor: string;
  pace: string;
  /** In place of the facts of the plans */
  facts: string[];
};

export type Pricing = {
  trial: Trial;
  /** The names of the two delivery speeds */
  speeds: [string, string];
  plans: Plan[];
  /** What holds for every plan, on the cards of the pricing page */
  facts: string[];
  customTitle: string;
  customText: string;
  extrasNote: string;
};

export type Review = { id: string; quote: string; name: string; role: string; photo?: string; isHidden?: boolean };

/** An article of the blog. The text is typed with a few signs for headings, lists and links, see lib/cms/posts.ts. */
export type Post = {
  id: string;
  /** The last part of the address: /blog/<slug> */
  slug: string;
  title: string;
  /** One or two sentences, for the list and for search results */
  description: string;
  /** The day it was published, e.g. "2026-12-29" */
  date: string;
  /** The clip next to it */
  mediaId: VideoRef;
  body: string;
  isHidden?: boolean;
  /** It has been on the website, so its address stays even if the title changes */
  isAddressFixed?: boolean;
};

export type Contact = { phone: string; whatsapp: string; email: string; address: string; /** When somebody answers, e.g. "10 am to 7 pm" */ hours: string };

export type Switches = {
  /** The kill switch: visitors see one page with a message, and nothing else */
  isOffline: boolean;
  offlineTitle: string;
  offlineText: string;
  hasWhatsAppButton: boolean;
  hasContactForm: boolean;
  /** Off: clips stand still and show their thumbnail */
  hasMotion: boolean;
  banner: { isOn: boolean; text: string; label: string; href: string };
};

/** Everything on the public site that can be changed. The first version comes from content/, see lib/cms/defaults.ts. */
export type SiteDoc = {
  name: string;
  description: string;
  media: MediaItem[];
  /** One video for each place in lib/cms/places.ts. A place that is missing here shows its standard video. */
  places: Record<string, VideoRef>;
  reel: ReelItem[];
  rows: Record<string, ClipRow>;
  portfolio: PortfolioItem[];
  categories: Category[];
  styles: StyleItem[];
  services: Service[];
  heroWords: string[];
  steps: Step[];
  helpful: IconText[];
  nextSteps: { title: string; text: string }[];
  included: IconText[];
  pricing: Pricing;
  questions: { home: Question[]; sending: Question[]; pricing: Question[] };
  reviews: Review[];
  posts: Post[];
  /** Titles, paragraphs and buttons, see lib/cms/texts.ts */
  text: Record<string, string>;
  /** Sections that are switched off, see lib/cms/sections.ts */
  hidden: string[];
  homeOrder: string[];
  contact: Contact;
  examples: { email: string; address: string };
  social: { instagram: string; youtube: string; linkedin: string };
  seo: Record<string, { title: string; description: string }>;
  isSearchable: boolean;
  switches: Switches;
};
