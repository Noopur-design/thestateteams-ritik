"use client";

import type { ReactNode } from "react";
import { Rive } from "@/components/ui/Rive";
import { useBehaviour } from "@/hooks/useBehaviour";

/** The closing call to action, where the visitor's mouse turns into one of Slate's cursors. The button goes in data-cursor-magic-cta. */
export function CursorMagic({ children }: { children: ReactNode }) {
  const ref = useBehaviour(() => import("./CursorMagic.behaviour"));
  return (
    <div
      ref={ref}
      className="c-cursor-magic relative block min-h-[60svh] py-fluid-6xl motion-safe:[@media(hover:hover)]:data-user-cursor-active:cursor-none motion-safe:[@media(hover:hover)]:data-user-cursor-active:[&_*]:!cursor-none"
    >
      <div className="relative size-full">
        <div className="container-sm flex flex-col items-center justify-center gap-fluid-md text-center text-balance">{children}</div>
      </div>
      <div className="pointer-events-none absolute inset-0 z-1 motion-reduce:hidden">
        <Rive scene="cursor-magic" artboard="footer-cta" stateMachine="footer-cta" fit="layout" alignment="topCenter" className="size-full" />
      </div>
    </div>
  );
}
