import { onceInView } from "./in-view";

/** immediate: straight away. idle: when the browser has a quiet moment. visible: when the element is nearly on screen. */
export type LoadWhen = "immediate" | "idle" | "visible";

export function whenIdle(callback: () => void, timeout = 2000) {
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    callback();
  };
  if (typeof requestIdleCallback === "function") {
    const id = requestIdleCallback(run, { timeout });
    const timer = window.setTimeout(run, timeout);
    return () => {
      done = true;
      cancelIdleCallback(id);
      window.clearTimeout(timer);
    };
  }
  const timer = window.setTimeout(run, 1);
  return () => {
    done = true;
    window.clearTimeout(timer);
  };
}

/** Runs a callback at the chosen moment. Returns a function that cancels it. */
export function scheduleLoad(when: LoadWhen, callback: () => void, { element, rootMargin }: { element: Element; rootMargin?: string }) {
  if (when === "immediate") {
    callback();
    return () => {};
  }
  return when === "idle" ? whenIdle(callback) : onceInView(element, callback, { rootMargin });
}

const interactions = ["pointerdown", "keydown", "touchstart", "scroll", "wheel"];
let quiet: Promise<void> | undefined;

/** Resolves on the visitor's first interaction, or about five seconds after the page has loaded. For heavy downloads. */
export function quietOrInteraction(delay = 5000) {
  quiet ??= new Promise((resolve) => {
    const done = () => {
      for (const name of interactions) window.removeEventListener(name, done, true);
      resolve();
    };
    for (const name of interactions) window.addEventListener(name, done, { once: true, capture: true, passive: true });
    const later = () => window.setTimeout(() => whenIdle(done), delay);
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
  });
  return quiet;
}
