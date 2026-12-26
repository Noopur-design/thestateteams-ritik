import { createStore } from "@/lib/store";

/**
 * The slides of the hero carousel, in order.
 * `seconds` is how long a slide stays; the island at the bottom of the screen shows the phrase, the colours and the font.
 * Phrases of up to 18 letters fit on every phone.
 */
export const stories = [
  { phrase: "clips in your style", seconds: 13.5, colors: ["#14C8FF", "#E1FF04"], font: "arial" },
  { phrase: "podcast highlights", seconds: 16.5, colors: ["#00B72B", "#5D03C5"], font: "manuka" },
  { phrase: "animated captions", seconds: 16, colors: ["#F5D451", "#FA5D1E"], font: "atak" },
  { phrase: "gaming highlights", seconds: 18, colors: ["#532876", "#F5D451"], font: "helvetica" },
] as const;

/** Which slide is in front, or about to be */
export const currentStory = createStore(0);
