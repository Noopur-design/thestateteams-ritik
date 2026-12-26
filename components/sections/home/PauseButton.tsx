"use client";

import { Pause, Play } from "lucide-react";
import { useStore } from "@/hooks/useStore";
import { motionPaused } from "@/lib/motion";

/** Stops and starts everything that moves by itself: the clips, their row and the changing word */
export function PauseButton() {
  const isPaused = useStore(motionPaused, false);
  const Icon = isPaused ? Play : Pause;
  return (
    <button
      type="button"
      onClick={() => motionPaused.set(!isPaused)}
      aria-label={isPaused ? "Play clips" : "Pause clips"}
      className="mx-auto flex size-11 cursor-pointer items-center justify-center rounded-full bg-white text-forest-500 motion-reduce:hidden"
    >
      <Icon className="size-4" fill="currentColor" strokeWidth={0} aria-hidden="true" />
    </button>
  );
}
