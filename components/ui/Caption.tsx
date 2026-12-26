"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { onceInView } from "@/lib/in-view";
import { captionColors, type CaptionColor } from "./caption-colors";

/** A word on a colored background, like the spoken word in the captions of a clip. The color wipes in when it is first seen. */
export function Caption({ color = "coral", children }: { color?: CaptionColor; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    return onceInView(element, () => element.classList.add("is-marked"), { rootMargin: "-8% 0px" });
  }, []);

  return (
    <span ref={ref} className="c-caption" style={{ "--caption-color": captionColors[color] } as CSSProperties}>
      {children}
    </span>
  );
}
