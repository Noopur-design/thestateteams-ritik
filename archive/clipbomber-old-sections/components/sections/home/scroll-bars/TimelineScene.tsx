"use client";

import { useEffect, useRef } from "react";
import { Rive } from "@/components/ui/Rive";
import { useRiveModel } from "@/hooks/useRiveModel";
import { device } from "@/lib/device";
import { getRive } from "@/lib/rive";

/** The video timeline, which moves with the scroll position */
export function TimelineScene() {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useRef<number>(null);
  const model = useRiveModel(ref);

  useEffect(() => {
    const scroll = model?.number("scroll"); // 0 to 100
    const update = () => {
      if (!scroll) return;
      if (device.get().isReducedMotion) {
        scroll.value = 100;
        getRive(ref.current)?.paintPausedFrame();
      } else if (progress.current !== null) {
        scroll.value = progress.current * 100;
      }
    };
    const onProgress = (event: Event) => {
      const { detail } = event as CustomEvent<{ target: Element; progress: number }>;
      if (detail.target !== ref.current) return;
      progress.current = detail.progress;
      update();
    };
    update();
    window.addEventListener("scrollBarsProgress", onProgress);
    const stopListening = device.listen(update);
    return () => {
      window.removeEventListener("scrollBarsProgress", onProgress);
      stopListening();
    };
  }, [model]);

  return (
    <div
      ref={ref}
      className="aspect-375/239 sm:aspect-1512/431"
      data-scroll=""
      data-scroll-event-progress="scrollBarsProgress"
      data-scroll-offset="0%,20%"
    >
      <Rive
        scene="scroll-bars"
        artboard="scroll-bars"
        stateMachine="scroll-bars"
        artboardMobile="mobile_scroll-bars"
        stateMachineMobile="mobile_scroll-bars"
        mobileBreakpoint="sm"
        className="size-full"
      />
    </div>
  );
}
