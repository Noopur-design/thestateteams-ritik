"use client";

import { useEffect, useRef } from "react";
import { Rive } from "@/components/ui/Rive";
import { getRive } from "@/lib/rive";

/** The animated Slate logo. It stands still while it is hidden. */
export function Logo({ isHidden }: { isHidden: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => getRive(ref.current)?.setPlaybackSuspended(isHidden), [isHidden]);

  return (
    <div ref={ref} className="c-rive-logo block aspect-166/42 max-lg:h-7.5 lg:h-10">
      <Rive scene="logo" artboard="logo" stateMachine="logo" loadWhen="idle" renderer="canvas-lite" className="size-full" />
    </div>
  );
}
