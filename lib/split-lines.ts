import { SplitText } from "gsap/SplitText";
import { gsap } from "./gsap";
import { pageReady } from "./page-entrance";

gsap.registerPlugin(SplitText);

export type SplitLinesResult = {
  el: HTMLElement;
  lines: Element[];
  /** Adds the "lines rise into place" animation to a timeline */
  addTo: (timeline: gsap.core.Timeline, at?: number) => gsap.core.Timeline;
  revert: () => void;
};

/** Waits for the fonts and the intro, so text is measured and shown at the right time. Rejects when aborted. */
export async function readyToSplit(signal: AbortSignal) {
  await document.fonts.ready;
  await pageReady(signal);
}

/** Splits text into lines, each hidden below its own mask */
export function splitLines(el: HTMLElement, { ignore }: { ignore?: string | Element | Element[] } = {}): SplitLinesResult | null {
  gsap.set(el, { opacity: 0 });
  let split: SplitText;
  try {
    split = SplitText.create(el, { type: "lines", mask: "lines", ignore, aria: "auto", linesClass: "split-lines" });
  } catch {
    return null;
  }
  const { lines } = split;
  if (!lines.length) {
    split.revert();
    return null;
  }
  gsap.set(lines, { yPercent: 130 });
  return {
    el,
    lines,
    addTo: (timeline, at = 0) => timeline.to(lines, { yPercent: 0, duration: 0.7, ease: "back.out(1.3)", stagger: 0.08 }, at),
    revert: () => split.revert(),
  };
}
