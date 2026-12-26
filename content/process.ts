import type { IconText, Step, StyleItem } from "@/lib/cms/types";

/** The four steps, on the home page (text) and on /how-it-works (full) */
export const steps: Step[] = [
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
];

/** Three ways to edit a clip. Their videos are chosen under "style.<id>" in lib/cms/places.ts. */
export const styles: StyleItem[] = [
  { id: "clean", name: "Clean", text: "Calm cuts and simple captions." },
  { id: "dynamic", name: "Dynamic", text: "Fast cuts, big words, punch-ins." },
  { id: "story", name: "Story", text: "A beginning, a middle and an end." },
];

/** What a client can send along, on /how-it-works */
export const helpful: IconText[] = [
  { icon: "FileVideo", title: "The original file", text: "A copy from a messaging app has lost quality." },
  { icon: "Search", title: "Topics that matter to you", text: "Tell us what the clips should be about." },
  { icon: "Bookmark", title: "Moments you remember", text: "A rough time is enough, for example 42:10." },
  { icon: "Ban", title: "Parts to leave out", text: "Names, numbers or jokes that should not be posted." },
  { icon: "Users", title: "Who the clips are for", text: "Customers and fans stop for different moments." },
];

/** What happens after somebody writes to us, on the contact page */
export const nextSteps = [
  { title: "We reply in the chat", text: "You get the plan that fits what you record, and we ask about anything that is still open." },
  { title: "We agree on the plan", text: "We settle the number of clips, the price and the delivery time with you over WhatsApp or phone." },
  { title: "You send the first recording", text: "We find the moments, cut the clips and deliver them in batches, with one revision round for each." },
];

/** The word that changes in the title of the home page */
export const heroWords = ["videos", "podcasts", "interviews", "streams", "lessons"];
