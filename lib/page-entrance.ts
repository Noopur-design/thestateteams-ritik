import { nextFrame, wait } from "./maths";
import { createStore } from "./store";

/**
 * Coordinates the logo intro, page changes and content entrances.
 * `is-anim-ready` on <html> means "page content may animate in". The enter-* utilities wait for it.
 */
export const DISMISSED = "site:preloader-dismissed";
export const REVEAL = "site:preloader-reveal";

const READY = "is-anim-ready";
const INSTANT = "is-anim-instant";
const root = () => document.documentElement;
const preloader = () => document.querySelector<HTMLElement>("[data-preloader]");

export const isPreloaderSkipped = () => root().classList.contains("is-preloader-seen");

function waitForEvent<T>(name: string, read: () => T, timeout = 5000) {
  return new Promise<T>((resolve) => {
    const done = () => {
      window.clearTimeout(timer);
      document.removeEventListener(name, done);
      resolve(read());
    };
    const timer = window.setTimeout(done, timeout);
    document.addEventListener(name, done);
  });
}

/** Resolves when the intro has gone, or straight away if there is none */
export const preloaderDismissed = () => (preloader() && !isPreloaderSkipped() ? waitForEvent(DISMISSED, () => undefined) : Promise.resolve(undefined));

const revealTime = () => Number(preloader()?.dataset.revealAt) || null;

/** Resolves with the time the intro started to open, or null if there is no intro */
function preloaderReveal(): Promise<number | null> {
  if (!preloader() || isPreloaderSkipped()) return Promise.resolve(null);
  const time = revealTime();
  return time === null ? waitForEvent(REVEAL, revealTime) : Promise.resolve(time);
}

/** Resolves when page content may animate in. Rejects with an AbortError when aborted. */
export function pageReady(signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const abort = () => {
      observer.disconnect();
      reject(new DOMException("Aborted", "AbortError"));
    };
    const observer = new MutationObserver(() => {
      if (!root().classList.contains(READY)) return;
      observer.disconnect();
      signal.removeEventListener("abort", abort);
      resolve();
    });
    if (signal.aborted) return abort();
    if (root().classList.contains(READY)) return resolve();
    signal.addEventListener("abort", abort, { once: true });
    observer.observe(root(), { attributes: true, attributeFilter: ["class"] });
  });
}

let run = 0;

function markReady(instant: boolean) {
  if (instant) root().classList.add(INSTANT);
  root().classList.add(READY);
  if (instant) requestAnimationFrame(() => root().classList.remove(INSTANT));
}

/** Whether the top menu has slid into place */
export const headerShown = createStore(false);
const showHeader = () => headerShown.set(true);

/** Hides content that animates in, ready for the next page */
export function resetEntrance() {
  run += 1;
  root().classList.add(INSTANT);
  root().classList.remove(READY);
  requestAnimationFrame(() => root().classList.remove(INSTANT));
}

type Entrance = { after?: Promise<unknown>; showHeaderAtOnce?: boolean; isInstant?: boolean };
/** Plays the page entrance. `after` lets a page transition finish first, `isInstant` leaves the movements out. */
export async function playEntrance({ after, showHeaderAtOnce = true, isInstant }: Entrance = {}) {
  const current = ++run;
  if (isInstant) {
    showHeader();
    markReady(true);
    return;
  }
  const isStale = () => current !== run;

  const revealedAt = await preloaderReveal();
  if (isStale()) return;

  if (revealedAt === null) {
    if (after) {
      await after;
      await wait(150);
      if (!isStale()) markReady(false);
      return;
    }
    await nextFrame();
    await nextFrame();
    if (isStale()) return;
    if (showHeaderAtOnce) showHeader();
    await wait(500);
    if (!isStale()) markReady(false);
    return;
  }

  // Content starts while the intro lifts away, 1.7s after it began, and the header a moment before
  const elapsed = (performance.now() - revealedAt) / 1000;
  const delay = 1.7 - elapsed;
  window.setTimeout(() => !isStale() && showHeader(), Math.max(0, delay - 0.2) * 1000);
  if (delay > 0) {
    await wait(delay * 1000);
    if (!isStale()) markReady(false);
  } else markReady(elapsed > 3.7);
}
