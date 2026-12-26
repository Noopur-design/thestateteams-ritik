import type { VideoData } from "@/lib/types";
import { serviceMedia } from "./media";
import { services } from "./services";

/** The buttons above the portfolio. The services come first, followed by kinds of videos that have no page of their own. */
export type Category = {
  /** In the address: /portfolio?category=<id> */
  id: string;
  name: string;
  /** For the WhatsApp message: "I would like clips from my <recordings>." */
  recordings: string;
};

export const categoryId = (name: string) => name.toLowerCase().replaceAll(" ", "-");

export const categories: Category[] = [
  ...services.map(({ name, recordings }) => ({ id: categoryId(name), name, recordings })),
  { id: "real-estate", name: "Real estate", recordings: "property videos" },
];

export type PortfolioClip = { category: string; video: VideoData & { alt: string } };

/** `alt` says what the clip shows, for search engines and people who cannot see it */
const work = (category: string, file: string, alt: string): PortfolioClip => ({
  category,
  video: { src: `/assets/portfolio/${file}.mp4`, poster: `/assets/portfolio/${file}.jpg`, width: 540, height: 960, alt },
});

/**
 * Our work, in the order of the page. To add a clip:
 *
 * 1. Save a vertical MP4 (H.264, 540 × 960, with sound, under 1.5 MB) and a JPG of its first frame in public/assets/portfolio.
 * 2. Add a line here with its category: podcasts, talking-head, interviews, gaming, lessons, business, livestreams or real-estate.
 *
 * Its category gets a button by itself. Mix the categories, so that clips of the same person do not end up next to each other.
 */
export const portfolio: PortfolioClip[] = [
  work("podcasts", "podcast-in-house-team", "Woman at a podcast microphone talking about in-house content teams"),
  work("business", "business-showroom", "Man on the phone in front of a sports car showroom"),
  work("real-estate", "property-high-rise", "Two residential towers at sunset"),
  work("talking-head", "talking-head-scripting", "Woman at a desk microphone talking about writing scripts"),
  work("interviews", "interview-introduction", "Man in an office chair introducing himself in German"),
  { category: "gaming", video: { ...serviceMedia.gaming, alt: "Racing game with a car on a night track" } },
  work("lessons", "lesson-line-spacing", "Man in a red T-shirt explaining line spacing"),
  work("real-estate", "property-duplex", "Walk through a modern duplex house"),
  work("business", "business-owners", "Man in a purple shirt talking to business owners in India"),
  work("talking-head", "talking-head-question", "Man in a white T-shirt speaking to the camera"),
  { category: "livestreams", video: { ...serviceMedia.livestream, alt: "Speaker at a workshop" } },
  work("podcasts", "podcast-content-team", "Woman at a podcast microphone talking about content for a fraction of the cost"),
  work("real-estate", "property-builder-floor", "Luxury house with four floors, lit up in the evening"),
  work("interviews", "interview-analysis", "Man in an office chair talking about a free analysis in German"),
  work("business", "business-obsession", "Man in a showroom talking about his passion for cars"),
  work("lessons", "lesson-readable-text", "Man in a red T-shirt explaining readable text"),
  work("talking-head", "talking-head-words", "Woman at a desk microphone explaining how to put ideas into words"),
  work("real-estate", "property-kitchen", "Walk through a large kitchen"),
  work("business", "business-system", "Man in a purple shirt explaining a sales system"),
  work("podcasts", "podcast-team-cost", "Woman at a podcast microphone talking about what a team costs"),
];

/** Only categories that have a clip, so that no button leads to an empty page */
export const usedCategories = categories.filter(({ id }) => portfolio.some(({ category }) => category === id));
