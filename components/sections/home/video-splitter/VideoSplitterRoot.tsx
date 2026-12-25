"use client";

import type { ReactNode } from "react";
import { useBehaviour } from "@/hooks/useBehaviour";

/** Makes the scene, the video and the list of chapters work together */
export function VideoSplitterRoot({ children }: { children: ReactNode }) {
  const ref = useBehaviour(() => import("./VideoSplitter.behaviour"));
  return (
    <div ref={ref} className="c-video-splitter grid grid-cols-14 gap-gutter" data-blurred="false" data-split="off" data-rive-plays-reduced="">
      {children}
    </div>
  );
}
