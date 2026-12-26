import type { Category, PortfolioItem } from "@/lib/cms/types";

/** The buttons above the portfolio. A category appears once it has a clip. */
export const categories: Category[] = [
  { id: "podcasts", name: "Podcasts", recordings: "podcasts" },
  { id: "talking-head", name: "Talking head", recordings: "talking-head videos" },
  { id: "interviews", name: "Interviews", recordings: "interviews" },
  { id: "gaming", name: "Gaming", recordings: "gaming videos" },
  { id: "lessons", name: "Lessons", recordings: "lessons" },
  { id: "business", name: "Business", recordings: "business videos" },
  { id: "livestreams", name: "Livestreams", recordings: "livestreams" },
  { id: "real-estate", name: "Real estate", recordings: "property videos" },
];

const work = (mediaId: string, category: string): PortfolioItem => ({ id: `work-${mediaId}`, mediaId, category });

/** Our work, in the order of the page. Categories are mixed, so that clips of the same person do not end up next to each other. */
export const portfolio: PortfolioItem[] = [
  work("podcast-in-house-team", "podcasts"),
  work("business-showroom", "business"),
  work("property-high-rise", "real-estate"),
  work("talking-head-scripting", "talking-head"),
  work("interview-introduction", "interviews"),
  work("clip-night-race", "gaming"),
  work("lesson-line-spacing", "lessons"),
  work("property-duplex", "real-estate"),
  work("business-owners", "business"),
  work("talking-head-question", "talking-head"),
  work("clip-event", "livestreams"),
  work("podcast-content-team", "podcasts"),
  work("property-builder-floor", "real-estate"),
  work("interview-analysis", "interviews"),
  work("business-obsession", "business"),
  work("lesson-readable-text", "lessons"),
  work("talking-head-words", "talking-head"),
  work("property-kitchen", "real-estate"),
  work("business-system", "business"),
  work("podcast-team-cost", "podcasts"),
];
