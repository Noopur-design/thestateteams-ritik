"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { onceInView } from "@/lib/in-view";

/** A word on a green background, like the spoken word in the captions of a clip. The color wipes in when it is first seen. */
export function Caption({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    return onceInView(element, () => element.classList.add("is-marked"), { rootMargin: "-8% 0px" });
  }, []);

  return (
    <span ref={ref} className="c-caption">
      {children}
    </span>
  );
}
