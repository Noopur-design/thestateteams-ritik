import { createStore } from "./store";

/** The page change in progress, or null. `isAdjacent` is set when the new page slides out of a previous/next tab. */
export const pageChange = createStore<{ to: URL; isAdjacent: boolean } | null>(null);

/** Set by a component that shows this address itself, without a new page. Page transitions then leave it alone. */
export const inPlaceChange = { path: "" };
