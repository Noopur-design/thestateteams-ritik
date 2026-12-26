"use client";

import { Rive } from "@/components/ui/Rive";
import { useBehaviour } from "@/hooks/useBehaviour";

/** A text field in which the question "What are we clipping today?" is typed out */
export function PromptBar() {
  const ref = useBehaviour(() => import("./PromptBar.behaviour"));
  return (
    <div className="container-sm my-fluid-4xl max-md:mb-0 md:my-fluid-6xl">
      <div className="md:container-sm">
        <div ref={ref} className="aspect-1099/156">
          <Rive scene="prompt-bar" artboard="prompt-bar" stateMachine="prompt-bar" className="size-full" />
        </div>
      </div>
    </div>
  );
}
