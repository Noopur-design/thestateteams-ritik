"use client";

import type { ReactNode } from "react";
import { useBehaviour } from "@/hooks/useBehaviour";

/** On large screens each card slides over the one before it */
export function ListingStack({ children }: { children: ReactNode }) {
  const ref = useBehaviour(() => import("./ListingStack.behaviour"), { when: "immediate" });
  return (
    <div ref={ref} className="c-listing-stack container-sm">
      {children}
    </div>
  );
}
