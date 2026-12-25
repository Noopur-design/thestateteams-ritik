import type LocomotiveScroll from "locomotive-scroll";
import { prefersReducedMotion } from "./device";
import { createStore } from "./store";

type Target = HTMLElement | number | string;
type ScrollToOptions = { offset?: number; duration?: number; immediate?: boolean };

/** Current scroll position, updated on every frame of smooth scrolling */
export const scrollState = createStore({ scroll: 0, limit: 0, velocity: 0, direction: 0, progress: 0 });

let instance: LocomotiveScroll | undefined;
let generation = 0;

/** Space to leave above a scroll target so the fixed menu does not cover it */
function headerOffset() {
  const header = document.querySelector<HTMLElement>(".c-header");
  return -((header?.offsetHeight ?? 0) + 16);
}

export const smoothScroll = {
  /** Starts smooth scrolling and the scroll-linked effects (data-scroll attributes) for the current page */
  async init() {
    const current = ++generation;
    const { default: Locomotive } = await import("locomotive-scroll");
    if (current !== generation) return;
    instance?.destroy();
    instance = new Locomotive({
      lenisOptions: {
        ...(prefersReducedMotion() ? { lerp: 1, duration: 0, smoothWheel: false } : {}),
        // Let the cookie banner scroll on its own
        prevent: (node: HTMLElement) => node.id === "cc-main",
      },
      scrollCallback: ({ scroll, limit, velocity, direction, progress }) => scrollState.set({ scroll, limit, velocity, direction, progress }),
    });
    if (window.location.hash.length > 1) {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (target) requestAnimationFrame(() => smoothScroll.scrollToElement(target, true));
    }
  },
  destroy() {
    generation += 1;
    instance?.destroy();
    instance = undefined;
  },
  start: () => instance?.start(),
  stop: () => instance?.stop(),
  /** Measures the scroll effects again after a layout change */
  resize: () => instance?.resize(),
  scrollTo: (target: Target, options?: ScrollToOptions) => instance?.scrollTo(target as HTMLElement, options),
  /** Tells the scroll effects about elements that were added after the page loaded */
  addElements: (container: HTMLElement) => instance?.addScrollElements(container),
  removeElements: (container: HTMLElement) => instance?.removeScrollElements(container),
  scrollToElement(element: HTMLElement, immediate = false) {
    const offset = headerOffset();
    const instant = immediate || prefersReducedMotion();
    if (instance) return instance.scrollTo(element, { offset, ...(instant ? { duration: 0 } : {}) });
    window.scrollTo({ top: Math.max(0, element.getBoundingClientRect().top + window.scrollY + offset), behavior: instant ? "instant" : "smooth" });
  },
};
