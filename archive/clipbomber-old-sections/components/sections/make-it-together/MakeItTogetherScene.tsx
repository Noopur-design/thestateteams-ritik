"use client";

import { Rive } from "@/components/ui/Rive";
import { useBehaviour } from "@/hooks/useBehaviour";

/** The animated cards of a team working on one project */
export function MakeItTogetherScene() {
  const ref = useBehaviour(() => import("./MakeItTogether.behaviour"));
  return (
    <div ref={ref} className="aspect-390/336 w-full md:aspect-1286/750">
      <Rive
        scene="product"
        artboard="product_make-it-together"
        stateMachine="product_make-it-together"
        artboardMobile="mobile_product_make-it-together"
        stateMachineMobile="mobile_product_make-it-together"
        className="size-full"
      />
    </div>
  );
}
