import { styleMedia, workflowMedia } from "./media";

/** How It Works. The home page shows the steps next to its animations, /how-it-works tells more about each of them. */
export const steps = [
  {
    label: "Step 01",
    title: "Upload Your Content",
    text: "Send us your long-form videos, podcasts, interviews or livestream recordings.",
    details:
      "Tell us which platforms you publish on, which editing style you like, and which topics or lines to avoid. Fonts, colors and a logo help us match your brand from the first batch.",
    image: workflowMedia.upload,
  },
  {
    label: "Step 02",
    title: "AI-Powered Analysis",
    text: "Our workflow analyzes transcripts and identifies potentially valuable moments.",
    details:
      "Clear answers, strong opinions, useful tips, good stories. AI makes a long recording quick to search, and the moments that make sense on their own go on to editing.",
    image: workflowMedia.analysis,
  },
  {
    label: "Step 03",
    title: "Clip Production",
    text: "Selected moments are transformed into vertical short-form videos with captions, reframing and editing.",
    details: "Every clip gets a clean start and finish, animated captions, 9:16 framing that follows the speaker, and standard audio enhancement.",
    image: workflowMedia.formats,
  },
  {
    label: "Step 04",
    title: "Quality Check & Delivery",
    text: "Clips go through technical checks and appropriate quality review before delivery.",
    details: "Finished clips arrive in scheduled batches, in one place. Send your feedback on a batch in one go: one consolidated revision round is included.",
    image: workflowMedia.delivery,
  },
];

export const editingStyles = [
  {
    name: "Clean",
    text: "Calm and professional. The words do the work.",
    points: ["Professional cuts", "Accurate captions", "Subtle zooms", "Clean presentation"],
    video: styleMedia.clean,
  },
  {
    name: "Dynamic",
    text: "Fast and energetic, with every key word on screen.",
    points: ["Animated captions", "Punch-ins", "Emphasis effects", "Energetic editing"],
    video: styleMedia.dynamic,
  },
  {
    name: "Story",
    text: "A beginning, a middle and an end, in one short video.",
    points: ["Narrative-focused editing", "Contextual openings", "Supporting visuals", "Storytelling"],
    video: styleMedia.story,
  },
];
