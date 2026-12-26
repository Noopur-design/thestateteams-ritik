import type { ImageData, VideoData } from "@/lib/types";

/**
 * Every clip and picture on the site, in one place. Folder: public/assets/clips
 *
 * They are cut from finished work of our own agencies, Loopsoop and RareFrames. The game in "night-race" was made for this site.
 * To show something else, add your files under a new name and change the name below. Under an old name,
 * browsers and the hosting may keep showing the old picture for weeks.
 *
 *   Clips are silent MP4 files (H.264, 540 × 960) of 4 to 8 seconds that loop, with a JPG of their first frame next to them.
 *   Stills are other moments of the same clip. Keep every clip under 600 KB: the home page plays seven of them at once.
 */
const clip = (name: string): VideoData => ({ src: `/assets/clips/${name}.mp4`, poster: `/assets/clips/${name}.jpg`, width: 540, height: 960 });
const still = (name: string): ImageData => ({ src: `/assets/clips/still-${name}.webp`, alt: "", width: 540, height: 960 });

/** One set for each service: the clip, and two more moments of the same recording */
const service = (name: string) => ({ sample: clip(name), stills: [still(`${name}-1`), still(`${name}-2`)] });
export const serviceMedia = {
  podcast: service("podcast"),
  talkingHead: service("talking-head"),
  interview: service("interview"),
  gaming: service("night-race"),
  educational: service("lessons"),
  business: service("business"),
  livestream: service("event"),
};

/** One sample clip for each editing style */
export const styleMedia = { clean: clip("style-clean"), dynamic: clip("style-dynamic"), story: clip("style-story") };

/** Moments of one podcast recording, for the picture of how a recording becomes clips */
export const podcastMoments = [still("podcast-3"), still("podcast-1"), still("podcast-2")];

/** A shot in landscape, which the third step turns into a vertical one */
export const landscapeShot: ImageData = { src: "/assets/clips/session.webp", alt: "", width: 1200, height: 674 };

/** The small pictures on the plan cards: each stands for 100 clips */
export const planPictures = [still("podcast-2"), still("night-race-1"), still("business-1"), still("lessons-2"), still("talking-head-2")];
