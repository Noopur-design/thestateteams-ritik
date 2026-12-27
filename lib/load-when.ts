import { onceInView } from "./in-view";

/** immediate: straight away. idle: when the browser has a quiet moment. visible: when the element is nearly on screen. */
export type LoadWhen = "immediate" | "idle" | "visible";

function whenIdle(callback: () => void, timeout = 2000) {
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
