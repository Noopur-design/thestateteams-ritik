import { styleMedia } from "./media";

/** The four steps, on the home page (text) and on /how-it-works (full) */
export const steps = [
  {
    title: "You send the video",
    text: "Tell us how many clips you want each month, then send your first recording.",
    full: "We agree on the number of clips a month and the delivery time over WhatsApp or phone. Then you send your first recording.",
  },
  {
    title: "We find the moments",
    text: "Our team goes through the recording and picks the parts worth posting.",
    full: "Our team goes through the recording and picks the parts worth posting. Each one has to make sense to someone who never saw the full video.",
  },
  {
    title: "We cut the clips",
    text: "Each moment becomes a short vertical video, made for a phone screen.",
    full: "Each moment becomes a short vertical video of its own. It is 1080\u00a0×\u00a01920, the size for Reels, Shorts and TikTok.",
  },
  {
    title: "You get them in batches",
    text: "Post the clips as they are, or pass them to your own editor.",
    full: "The batches arrive on a schedule, with one revision round for each. Post the clips as they are, or pass them to your own editor.",
  },
] as const;

export const editingStyles = [
  { name: "Clean", text: "Calm cuts and simple captions.", video: styleMedia.clean },
  { name: "Dynamic", text: "Fast cuts, big words, punch-ins.", video: styleMedia.dynamic },
  { name: "Story", text: "A beginning, a middle and an end.", video: styleMedia.story },
];
