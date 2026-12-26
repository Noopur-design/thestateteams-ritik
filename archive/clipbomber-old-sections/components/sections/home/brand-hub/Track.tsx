"use client";

import { BlossomCarousel, type BlossomCarouselHandle } from "@blossom-carousel/react";
import clsx from "clsx";
import { useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/device";

/** A row that can be scrolled, swiped or dragged. Its slides (data-blossom-slide) get the class is-in-view while they can be seen. */
export function Track({ className, children }: { className: string; children: ReactNode }) {
  const carousel = useRef<BlossomCarouselHandle>(null);

  useEffect(() => {
    const track = carousel.current?.element;
    if (!track) return;
    const slides = track.querySelectorAll("[data-blossom-slide]");
    if (prefersReducedMotion()) {
      for (const slide of slides) slide.classList.add("is-in-view");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) target.classList.toggle("is-in-view", isIntersecting);
      },
      { root: track, threshold: [0, 0.01, 0.25, 0.5, 1] },
    );
    for (const slide of slides) observer.observe(slide);
    return () => observer.disconnect();
  }, []);

  return (
    <BlossomCarousel ref={carousel} className={clsx("grid!", className)}>
      {children}
    </BlossomCarousel>
  );
}
