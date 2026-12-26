import { styleMedia } from "./media";

/** The four steps, on the home page and on /how-it-works. Each has its own picture in components/sections/process/scenes.tsx. */
export const steps = [
  {
    scene: "chat",
    title: "Tell us what you need",
    text: "What you record, the style you like and how many clips you want.",
    details: "Share your fonts, colors and logo too, and the first batch already looks like your brand.",
  },
  {
    scene: "pick",
    title: "We pick the moments",
    text: "Our editors go through the footage and choose what stands on its own.",
    details: "A clear answer, a strong opinion, a good story. Each clip has to make sense to someone who never saw the full video.",
  },
  {
    scene: "edit",
    title: "We edit every clip",
    text: "Vertical framing, captions, pacing and clean sound.",
    details: "Then a second check of captions, framing and audio before anything reaches you.",
  },
  {
    scene: "post",
    title: "You post them",
    text: "Finished clips arrive in scheduled batches, ready to upload.",
    details: "Send your feedback on a batch in one go. One revision round is included.",
  },
] as const;

export type SceneName = (typeof steps)[number]["scene"];

export const editingStyles = [
  { name: "Clean", text: "Calm cuts and simple captions.", video: styleMedia.clean },
  { name: "Dynamic", text: "Fast cuts, big words, punch-ins.", video: styleMedia.dynamic },
  { name: "Story", text: "A beginning, a middle and an end.", video: styleMedia.story },
];
