import { createStore } from "./store";

/** Stops everything that moves by itself: while a clip of the portfolio is open, and when "Moving videos" is off in the admin panel */
export const motionPaused = createStore(false);
