"use client";

import clsx from "clsx";
import { useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { readyToSplit, splitLines, type SplitLinesResult } from "@/lib/split-lines";

/** Shows its one child (usually a heading) line by line once the page is ready */
export function SplitLines({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    const target = host?.firstElementChild;
    if (!host || !(target instanceof HTMLElement)) return;
    const abort = new AbortController();
    let split: SplitLinesResult | null = null;
    let timeline: gsap.core.Timeline | undefined;

    const showAtOnce = () => {
      host.classList.add("is-split-done");
      gsap.set(target, { clearProps: "opacity" });
    };

    const play = async () => {
      gsap.set(target, { opacity: 0 });
      if (prefersReducedMotion()) return showAtOnce();
      await readyToSplit(abort.signal);
      split = splitLines(target);
      if (!split) return showAtOnce();

      host.classList.add("is-split-playing");
      gsap.set(split.el, { opacity: 1 });
      timeline = gsap.timeline({
        onComplete: () => {
          // Put the plain text back, so it can wrap freely when the window is resized
          split?.revert();
          split = null;
          gsap.set(target, { clearProps: "opacity" });
          host.classList.replace("is-split-playing", "is-split-done");
        },
      });
      split.addTo(timeline);
    };
    play().catch(() => undefined); // aborted: the page has already changed

    return () => {
      abort.abort();
      timeline?.kill();
      split?.revert();
      host.classList.remove("is-split-playing");
    };
  }, []);

  return (
    <div ref={ref} className={clsx("c-split-lines", className)}>
      {children}
    </div>
  );
}
