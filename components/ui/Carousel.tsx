"use client";

import { BlossomCarousel } from "@blossom-carousel/react";
import clsx from "clsx";
import { Children, useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/device";

type CarouselProps = {
  header?: ReactNode;
  /** Each child becomes a slide. Slides grow into place when they come into view if they have data-carousel-slide. */
  children: ReactNode;
  /** Keeps the slides inside the page margins on large screens */
  contained?: boolean;
  trackClassName?: string;
};

/** A row of cards that can be scrolled, swiped or dragged */
export function Carousel({ header, children, contained, trackClassName }: CarouselProps) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const track = root.current?.querySelector("[blossom-carousel]");
    const slides = root.current?.querySelectorAll("[data-carousel-slide]") ?? [];
    if (!track || prefersReducedMotion()) {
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
    <section ref={root} className={clsx("c-carousel flex flex-col gap-fluid-xl overflow-hidden", contained && "is-contained")}>
      {header && (
        <div className="container-sm">
          <header className="grid gap-x-gutter gap-y-fluid-md max-sm:grid-cols-1 sm:grid-cols-14">{header}</header>
        </div>
      )}
      <div className={contained ? "md:container-sm" : undefined}>
        <div className={contained ? "md:overflow-hidden md:*:rounded-lg" : undefined}>
          <BlossomCarousel className={clsx("c-carousel_track grid! gap-gutter", trackClassName)}>
            {Children.map(children, (child) => (
              <div className="row-start-1 min-w-0">{child}</div>
            ))}
          </BlossomCarousel>
        </div>
      </div>
    </section>
  );
}
