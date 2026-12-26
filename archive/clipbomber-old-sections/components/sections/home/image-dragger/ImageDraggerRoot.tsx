"use client";

import type { ReactNode } from "react";
import { useBehaviour } from "@/hooks/useBehaviour";

/** Makes the scenes and the layers panel in the image dragger work together */
export function ImageDraggerRoot({ children }: { children: ReactNode }) {
  const ref = useBehaviour(() => import("./ImageDragger.behaviour"), { rootMargin: "100%" });
  return (
    <div ref={ref} data-rive-plays-reduced="">
      {children}
    </div>
  );
}
