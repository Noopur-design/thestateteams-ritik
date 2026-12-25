"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/device";
import { gsap } from "@/lib/gsap";

/** Opens and closes a <details> element smoothly. Put `details` on it and `content` on the part that folds away. */
export function useAnimatedDetails(isOpen: boolean, { instant = false }: { instant?: boolean } = {}) {
  const details = useRef<HTMLDetailsElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = details.current;
    const body = content.current;
    if (!box || !body) return;
    const wasOpen = box.open;
    if (instant || prefersReducedMotion()) {
      gsap.killTweensOf(body);
      gsap.set(body, { clearProps: "height,overflow" });
      box.open = isOpen;
      return;
    }
    if (!isOpen && !wasOpen) return;
    const from = wasOpen ? body.offsetHeight : 0;
    // The content is only in the layout while <details> is open, so open it first and close it last
    box.open = true;
    gsap.killTweensOf(body);
    gsap.fromTo(
      body,
      { height: from, overflow: "hidden" },
      {
        height: isOpen ? body.scrollHeight : 0,
        duration: 0.35,
        ease: "power2.out",
        clearProps: "height,overflow",
        onComplete: () => void (box.open = isOpen),
      },
    );
  }, [isOpen, instant]);

  return { details, content };
}
