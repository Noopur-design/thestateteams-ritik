"use client";

import clsx from "clsx";
import { useEffect, useRef } from "react";
import type { Breakpoint } from "@/lib/breakpoints";
import type { LoadWhen } from "@/lib/load-when";
import { RiveController, type RiveRenderer } from "@/lib/rive";

export type RiveProps = {
  /** File name in public/rive/scenes, without ".riv" */
  scene: string;
  artboard: string;
  stateMachine?: string;
  /** Used instead on small screens */
  artboardMobile?: string;
  stateMachineMobile?: string;
  mobileBreakpoint?: Breakpoint;
  loadWhen?: LoadWhen;
  /** canvas-lite is a much smaller download, for simple scenes */
  renderer?: RiveRenderer;
  rootMargin?: string;
  fit?: string;
  alignment?: string;
  autoplay?: boolean;
  autoBind?: boolean;
  className?: string;
  /** Use "span" inside headings and paragraphs */
  as?: "div" | "span";
};

/** An interactive Rive animation */
export function Rive({
  scene,
  artboard,
  stateMachine,
  artboardMobile,
  stateMachineMobile,
  mobileBreakpoint = "md",
  loadWhen = "visible",
  renderer = "webgl2",
  rootMargin = "200px",
  fit = "contain",
  alignment,
  autoplay = true,
  autoBind = true,
  className,
  as: Tag = "div",
}: RiveProps) {
  const ref = useRef<HTMLDivElement & HTMLSpanElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const controller = new RiveController(ref.current);
    controller.mount();
    return () => controller.unmount();
  }, []);

  return (
    <Tag
      ref={ref}
      className={clsx(className, "c-rive inline-block")}
      data-rive=""
      data-src={`/rive/scenes/${scene}.riv`}
      data-artboard={artboard}
      data-artboard-mobile={artboardMobile}
      data-state-machine={stateMachine}
      data-state-machine-mobile={stateMachineMobile}
      data-mobile-breakpoint={mobileBreakpoint}
      data-load-when={loadWhen}
      data-renderer={renderer}
      data-root-margin={rootMargin}
      data-fit={fit}
      data-alignment={alignment}
      data-autoplay={autoplay}
      data-auto-bind={autoBind}
    >
      <canvas className="size-full" />
    </Tag>
  );
}
