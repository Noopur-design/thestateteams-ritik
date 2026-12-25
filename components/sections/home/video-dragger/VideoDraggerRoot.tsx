"use client";

import type { ReactNode } from "react";
import { useBehaviour } from "@/hooks/useBehaviour";

/** Makes the scenes in the video dragger work together */
export function VideoDraggerRoot({ children }: { children: ReactNode }) {
  const ref = useBehaviour(() => import("./VideoDragger.behaviour"));
  return (
    <div ref={ref} data-rive-plays-reduced="">
      {children}
    </div>
  );
}
