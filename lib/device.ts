import { breakpoints } from "./breakpoints";
import { createStore } from "./store";

const queries = {
  isReducedMotion: "(prefers-reduced-motion: reduce)",
  isTouchScreen: "(hover: none)",
  isTouchOrSmall: `(max-width: ${breakpoints.sm}px), (hover: none)`,
  isPortrait: "(orientation: portrait)",
};

export type Device = Record<keyof typeof queries, boolean>;

const isBrowser = typeof window !== "undefined";
const names = Object.keys(queries) as (keyof Device)[];
const read = () => Object.fromEntries(names.map((name) => [name, isBrowser && matchMedia(queries[name]).matches])) as Device;

/** What the visitor's device and settings are like. Updates when they change. */
export const device = createStore<Device>(read());

/** Window size, updated 200ms after a resize ends */
export const screenSize = createStore({ width: 0, height: 0 });

if (isBrowser) {
  for (const name of names) matchMedia(queries[name]).addEventListener("change", () => device.set(read()));

  const measure = () => screenSize.set({ width: window.innerWidth, height: window.innerHeight });
  let timer = 0;
  measure();
  window.addEventListener("resize", () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(measure, 200);
  });
}

export const prefersReducedMotion = () => device.get().isReducedMotion;
