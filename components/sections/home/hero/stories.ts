import { createStore } from "@/lib/store";

/**
 * The slides of the hero carousel, in order.
 * `seconds` is how long a slide stays; the island at the bottom of the screen shows the phrase, the colours and the font.
 */
export const stories = [
  { phrase: "always on brand", seconds: 13.5, colors: ["#14C8FF", "#E1FF04"], font: "arial" },
  { phrase: "with a single prompt", seconds: 16.5, colors: ["#00B72B", "#5D03C5"], font: "manuka" },
  { phrase: "every format from one file", seconds: 16, colors: ["#F5D451", "#FA5D1E"], font: "atak" },
  { phrase: "paid ads that match the campaign", seconds: 18, colors: ["#0D4C93", "#FE333F"], font: "helvetica" },
] as const;

/** Which slide is in front, or about to be */
export const currentStory = createStore(0);
