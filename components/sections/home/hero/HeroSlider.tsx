"use client";

import type { ReactNode } from "react";
import { useBehaviour } from "@/hooks/useBehaviour";

/** Makes the hero slides fly in, follow each other, and react to dragging */
export function HeroSlider({ children }: { children: ReactNode }) {
  const ref = useBehaviour(() => import("./HeroCarousel.behaviour"), { when: "idle" });
  return (
    <div ref={ref} data-hero-carousel="" data-intro="pending" className="relative isolate cursor-grab max-md:overflow-hidden [&.is-flipping]:touch-none">
      <div className="@container">
        <div
          data-hero-carousel-track=""
          className="relative flex cursor-grab touch-pan-y items-center justify-center select-none in-data-dragging:cursor-grabbing max-md:gap-gutter md:justify-between"
        >
          {children}
        </div>
      </div>
      {/* Lies over the slides while they move, so they can be caught */}
      <div
        className="pointer-events-none absolute inset-0 z-50 cursor-grab in-data-dragging:cursor-grabbing in-[.is-flipping]:pointer-events-auto"
        aria-hidden="true"
      />
    </div>
  );
}
