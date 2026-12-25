"use client";

import type { ReactNode } from "react";
import { useBehaviour } from "@/hooks/useBehaviour";

const canvas = "pointer-events-none absolute top-0 left-0 h-[140%] w-full";

/** Paper ribbons that unzip while scrolling and show a dark green room behind them, with the title inside */
export function ShapeUnzip({ children }: { children: ReactNode }) {
  const ref = useBehaviour(() => import("./ShapeUnzip.behaviour"), { rootMargin: "100%" });
  return (
    <div ref={ref} className="relative z-1 overflow-visible pt-[50vw] max-md:pb-fluid-3xl md:pt-[45vw] md:pb-fluid-5xl">
      <canvas className={`${canvas} z-0`} aria-hidden="true" data-room="" />
      <div className="container-sm relative z-1">{children}</div>
      <canvas className={`${canvas} z-2`} aria-hidden="true" data-ribbons="" />
      <div className="pointer-events-none absolute inset-0 z-3 overflow-visible" aria-hidden="true" data-stars="" />
    </div>
  );
}
