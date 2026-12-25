"use client";

import { useSyncExternalStore } from "react";
import type { Store } from "@/lib/store";

/** Reads a store in a component and re-renders when it changes. `onServer` is the value used before the page is interactive. */
export function useStore<T>(store: Store<T>, onServer: T) {
  return useSyncExternalStore(store.listen, store.get, () => onServer);
}
