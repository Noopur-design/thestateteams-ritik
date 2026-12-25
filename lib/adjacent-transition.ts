import { prefersReducedMotion } from "./device";

/** The previous/next tabs at the page edges open into the new page, using the browser's View Transitions */

const isSafari = () => /safari/i.test(navigator.userAgent) && !/chrome|chromium|crios|fxios|edg|android/i.test(navigator.userAgent);

export const markSafari = () => document.documentElement.classList.toggle("is-safari", isSafari());

export const canSlide = () =>
  typeof document.startViewTransition === "function" && window.matchMedia("(min-width: 48rem)").matches && !prefersReducedMotion() && !isSafari();

/** Holds scroll-linked images where they are, so they do not jump when scrolling is switched off */
export function freezeParallax() {
  for (const element of document.querySelectorAll<HTMLElement>("[data-scroll-speed]")) {
    if (!element.style.transform) continue;
    element.style.setProperty("--parallax-freeze", element.style.transform);
    element.classList.add("is-parallax-frozen");
  }
}

/** Gets the clicked tab and its sheet ready to grow into the next page */
export function armSheet(link: HTMLElement) {
  const root = document.documentElement;
  const direction = link.dataset.adjacent;
  const sheet = document.querySelector<HTMLElement>(`[data-adjacent-sheet="${direction}"]`);
  root.classList.remove("is-adjacent-enter");
  root.classList.add("is-adjacent-navigating");
  root.dataset.pageDirection = direction === "prev" ? "back" : "forward";
  for (const element of document.querySelectorAll<HTMLElement>("[data-adjacent-sheet-target], [data-adjacent-sheet]")) {
    element.style.viewTransitionName = "none";
  }
  if (!sheet) return;

  link.closest("[data-adjacent-rail]")?.classList.add("is-sheet-armed", "is-chrome-out");
  Object.assign(sheet.style, { transition: "none", translate: "0 -50%" });
  Object.assign(link.style, { transition: "none", translate: "0", pointerEvents: "none" });
  const chrome = [...link.querySelectorAll<HTMLElement>("[data-adjacent-chrome]")];
  for (const element of chrome) {
    Object.assign(element.style, { transition: "none", opacity: "1", translate: "0" });
    for (const svg of element.querySelectorAll("svg")) Object.assign(svg.style, { transition: "none", opacity: "1" });
  }
  void sheet.offsetWidth; // apply the styles above before the browser takes its snapshot
  sheet.style.viewTransitionName = "adjacent-sheet";
  chrome.forEach((element, i) => (element.style.viewTransitionName = `adjacent-chrome-${i}`));
  const page = document.querySelector<HTMLElement>("[data-adjacent-page]");
  if (page) page.style.viewTransitionName = "adjacent-exit";
}

/** Keeps the old page looking scrolled while the window itself goes back to the top */
export function pinPage() {
  const page = document.querySelector<HTMLElement>("[data-adjacent-page]");
  if (!window.scrollY || !page) return;
  Object.assign(page.style, { transform: `translateY(${-window.scrollY}px)`, width: "100%", willChange: "transform" });
  window.scrollTo({ top: 0, behavior: "instant" });
}
