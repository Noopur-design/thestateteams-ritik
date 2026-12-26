import type { VideoData } from "@/lib/types";

/**
 * The silent clips on all pages, in one place. Folder: public/assets/clips. The portfolio has its own list, content/portfolio.ts.
 *
 * They are cut from finished work of our own agencies, Loopsoop and RareFrames. The game in "night-race"
 * and "recording-to-clips", which shows what clipping is, were made for this site.
 * To show something else, add your files under a new name and change the name below. Under an old name,
 * browsers and the hosting may keep showing the old picture for weeks.
 *
 *   Clips are silent MP4 files (H.264, 540 × 960) of 4 to 8 seconds that loop, with a JPG of their first frame next to them.
 *   They are always shown whole, in cards of the same shape. Keep every clip under 600 KB: the home page plays seven at once.
 */
const clip = (name: string): VideoData => ({ src: `/assets/clips/${name}.mp4`, poster: `/assets/clips/${name}.jpg`, width: 540, height: 960 });

/** The clip of each service: on its card, on its page and in the moving row on the home page */
export const serviceMedia = {
  podcast: clip("podcast"),
  talkingHead: clip("talking-head"),
  interview: clip("interview"),
  gaming: clip("night-race"),
  educational: clip("lessons"),
  business: clip("business"),
  livestream: clip("event"),
};

/** On /how-it-works: a frame finds two moments in a wide recording, and each becomes a clip */
export const recordingToClips = clip("recording-to-clips");

/** Next to the four steps on the home page */
export const walkthrough = clip("walkthrough");

/** One sample clip for each editing style */
export const styleMedia = { clean: clip("style-clean"), dynamic: clip("style-dynamic"), story: clip("style-story") };
