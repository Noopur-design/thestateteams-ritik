import { createStore } from "./store";

/** Whether the visitor has stopped the moving clips with the pause button. It holds for all pages until the tab is closed. */
export const motionPaused = createStore(false);
