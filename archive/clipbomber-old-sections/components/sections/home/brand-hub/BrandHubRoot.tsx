"use client";

import type { ReactNode } from "react";
import { useBehaviour } from "@/hooks/useBehaviour";

/** Runs the scroll animation of the brand hub */
export function BrandHubRoot({ children }: { children: ReactNode }) {
  const ref = useBehaviour(() => import("./BrandHub.behaviour"), { when: "idle" });
  return (
    <div ref={ref} className="c-brand-hub container my-fluid-3xl pb-fluid-md max-md:mt-fluid-4xl max-md:mb-0">
      {children}
    </div>
  );
}
