import { styleMedia } from "./media";

/** The four steps, on the home page (text) and on /how-it-works (full). Each has its own picture in components/sections/process/scenes.tsx. */
export const steps = [
  {
    scene: "chat",
    title: "Tell us what you need",
    text: "What you record, the style you like and how many clips you want.",
    full: "Tell us what you record, the style you like and how many clips you want. We agree on a schedule before you send anything.",
  },
  {
    scene: "pick",
    title: "We pick the moments",
    text: "Our editors go through the footage and choose what stands on its own.",
    full: "Our editors go through the footage and choose moments that make sense to someone who never saw the full video.",
  },
  {
    scene: "edit",
    title: "We edit every clip",
    text: "Vertical framing, captions, pacing and clean sound.",
    full: "We frame, caption and pace each clip, then check it a second time before it reaches you.",
  },
  {
    scene: "post",
    title: "You post them",
    text: "Finished clips arrive in scheduled batches, ready to upload.",
    full: "Finished 1080 × 1920 files arrive in scheduled batches, with one revision round for each batch.",
  },
] as const;

export type SceneName = (typeof steps)[number]["scene"];

export const editingStyles = [
  { name: "Clean", text: "Calm cuts and simple captions.", video: styleMedia.clean },
  { name: "Dynamic", text: "Fast cuts, big words, punch-ins.", video: styleMedia.dynamic },
  { name: "Story", text: "A beginning, a middle and an end.", video: styleMedia.story },
];
