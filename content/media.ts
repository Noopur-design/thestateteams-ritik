import type { MediaItem } from "@/lib/cms/types";

/** A clip in public/assets: an MP4 (H.264, 540 × 960) with a JPG of its first frame next to it */
const file = (path: string, duration: number, size: number, hasSound = false) =>
  ({
    kind: "file",
    src: `/assets/${path}.mp4`,
    poster: `/assets/${path}.jpg`,
    width: 540,
    height: 960,
    duration,
    size,
    hasSound,
    addedAt: "2026-12-26",
    origin: "site",
  }) as const;

/**
 * The videos that come with the site. More are added in the admin panel, under Uploads.
 *
 * They are cut from finished work of our own agencies, Loopsoop and RareFrames, except "clip-night-race" and "clip-recording-to-clips",
 * which were made for this site. To replace a file by hand, save the new one under a new name: under an old name, browsers and the
 * hosting may keep showing the old picture for weeks.
 */
export const media: MediaItem[] = [
  // Silent clips for the pages
  { id: "clip-podcast", title: "Podcast with captions", ...file("clips/podcast", 4.9, 276674), tags: ["podcast"] },
  { id: "clip-talking-head", title: "Creator at a desk", ...file("clips/talking-head", 5.4, 266887), tags: ["talking head"] },
  { id: "clip-interview", title: "Interview in an office", ...file("clips/interview", 4.1, 205306), tags: ["interview"] },
  { id: "clip-night-race", title: "Night race", alt: "Racing game with a car on a night track", ...file("clips/night-race", 6.0, 934102), tags: ["gaming"] },
  { id: "clip-lessons", title: "Typography lesson", ...file("clips/lessons", 7.2, 383244), tags: ["lesson"] },
  { id: "clip-business", title: "Car showroom", ...file("clips/business", 7.0, 418339), tags: ["business"] },
  { id: "clip-event", title: "Workshop highlights", alt: "Speaker at a workshop", ...file("clips/event", 4.9, 265868), tags: ["livestream"] },
  { id: "clip-style-clean", title: "Style: Clean", ...file("clips/style-clean", 3.3, 148976), tags: ["style"] },
  { id: "clip-style-dynamic", title: "Style: Dynamic", ...file("clips/style-dynamic", 5.8, 407655), tags: ["style"] },
  { id: "clip-style-story", title: "Style: Story", ...file("clips/style-story", 5.6, 443933), tags: ["style"] },
  { id: "clip-walkthrough", title: "House tour", ...file("clips/walkthrough", 7.4, 555615), tags: ["real estate"] },
  { id: "clip-recording-to-clips", title: "From recording to clips", ...file("clips/recording-to-clips", 7.2, 592795), tags: ["explainer"] },
  // Portfolio, with sound
  {
    id: "podcast-in-house-team",
    title: "In-house team or not",
    alt: "Woman at a podcast microphone talking about in-house content teams",
    ...file("portfolio/podcast-in-house-team", 9.7, 719298, true),
    tags: ["podcast"],
  },
  {
    id: "business-showroom",
    title: "Showroom phone call",
    alt: "Man on the phone in front of a sports car showroom",
    ...file("portfolio/business-showroom", 12.8, 1027258, true),
    tags: ["business"],
  },
  {
    id: "property-high-rise",
    title: "Towers at sunset",
    alt: "Two residential towers at sunset",
    ...file("portfolio/property-high-rise", 7.8, 918491, true),
    tags: ["real estate"],
  },
  {
    id: "talking-head-scripting",
    title: "Stuck with scripting",
    alt: "Woman at a desk microphone talking about writing scripts",
    ...file("portfolio/talking-head-scripting", 11.9, 698810, true),
    tags: ["talking head"],
  },
  {
    id: "interview-introduction",
    title: "Introduction",
    alt: "Man in an office chair introducing himself in German",
    ...file("portfolio/interview-introduction", 10.0, 472515, true),
    tags: ["interview"],
  },
  {
    id: "lesson-line-spacing",
    title: "Line spacing",
    alt: "Man in a red T-shirt explaining line spacing",
    ...file("portfolio/lesson-line-spacing", 9.3, 616468, true),
    tags: ["lesson"],
  },
  {
    id: "property-duplex",
    title: "Duplex tour",
    alt: "Walk through a modern duplex house",
    ...file("portfolio/property-duplex", 9.6, 1352285, true),
    tags: ["real estate"],
  },
  {
    id: "business-owners",
    title: "Business owners in India",
    alt: "Man in a purple shirt talking to business owners in India",
    ...file("portfolio/business-owners", 14.0, 1439609, true),
    tags: ["business"],
  },
  {
    id: "talking-head-question",
    title: "The great question",
    alt: "Man in a white T-shirt speaking to the camera",
    ...file("portfolio/talking-head-question", 6.7, 322351, true),
    tags: ["talking head"],
  },
  {
    id: "podcast-content-team",
    title: "A full content team",
    alt: "Woman at a podcast microphone talking about content for a fraction of the cost",
    ...file("portfolio/podcast-content-team", 8.0, 590134, true),
    tags: ["podcast"],
  },
  {
    id: "property-builder-floor",
    title: "House in the evening",
    alt: "Luxury house with four floors, lit up in the evening",
    ...file("portfolio/property-builder-floor", 10.5, 1501652, true),
    tags: ["real estate"],
  },
  {
    id: "interview-analysis",
    title: "The free analysis",
    alt: "Man in an office chair talking about a free analysis in German",
    ...file("portfolio/interview-analysis", 7.8, 357562, true),
    tags: ["interview"],
  },
  {
    id: "business-obsession",
    title: "Obsession with cars",
    alt: "Man in a showroom talking about his passion for cars",
    ...file("portfolio/business-obsession", 9.9, 726410, true),
    tags: ["business"],
  },
  {
    id: "lesson-readable-text",
    title: "Readable text",
    alt: "Man in a red T-shirt explaining readable text",
    ...file("portfolio/lesson-readable-text", 6.5, 385772, true),
    tags: ["lesson"],
  },
  {
    id: "talking-head-words",
    title: "Ideas into words",
    alt: "Woman at a desk microphone explaining how to put ideas into words",
    ...file("portfolio/talking-head-words", 5.6, 333154, true),
    tags: ["talking head"],
  },
  {
    id: "property-kitchen",
    title: "Kitchen tour",
    alt: "Walk through a large kitchen",
    ...file("portfolio/property-kitchen", 6.4, 781172, true),
    tags: ["real estate"],
  },
  {
    id: "business-system",
    title: "The sales system",
    alt: "Man in a purple shirt explaining a sales system",
    ...file("portfolio/business-system", 9.9, 946673, true),
    tags: ["business"],
  },
  {
    id: "podcast-team-cost",
    title: "What a team costs",
    alt: "Woman at a podcast microphone talking about what a team costs",
    ...file("portfolio/podcast-team-cost", 3.6, 330059, true),
    tags: ["podcast"],
  },
];
