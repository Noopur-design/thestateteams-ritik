"use client";

import clsx from "clsx";
import { useId, type ReactNode } from "react";
import { useBehaviour } from "@/hooks/useBehaviour";

type CursorWordProps = {
  /** Text with one <strong> word in it: the word that gets dragged in */
  children: ReactNode;
  /** Which side of the screen the word comes from */
  from?: "start" | "end";
  /** Play as soon as the page is ready, instead of when scrolled to */
  playOnVisible?: boolean;
  className?: string;
};

/** A heading where a mouse pointer carries one word into place */
export function CursorWord({ children, from = "start", playOnVisible = false, className }: CursorWordProps) {
  const ref = useBehaviour(() => import("./CursorWord.behaviour"), { when: "immediate" });
  return (
    <div ref={ref} className={clsx("c-cursor-word", className)} data-from={from} data-play-on-visible={playOnVisible}>
      <div data-cursor-word-text="">{children}</div>
      <span hidden data-cursor-word-pointer="">
        <Pointer />
      </span>
    </div>
  );
}

function Pointer() {
  const shadow = useId();
  return (
    <svg width="38" height="41" viewBox="0 0 38 41" fill="none" className="c-cursor-word_cursor-icon" aria-hidden="true">
      <g filter={`url(#${shadow})`}>
        <path
          d="M5.01416 6.04639C4.58546 4.26566 6.43787 2.83551 8.03076 3.62744L8.18408 3.71143L31.0708 17.3452V17.3462C32.6993 18.3164 32.3514 20.769 30.5171 21.2476L20.2065 23.936L15.2935 32.8706C14.3533 34.5799 11.8019 34.2383 11.3452 32.3413L5.01416 6.04639Z"
          fill="var(--color-accent)"
          stroke="var(--color-neutral-300)"
          strokeWidth="2.32411"
        />
      </g>
      <defs>
        <filter id={shadow} x="0" y="0" width="37.0641" height="40.4777" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="1.54941" stdDeviation="1.89372" floodColor="#000" floodOpacity="0.2" />
        </filter>
      </defs>
    </svg>
  );
}
