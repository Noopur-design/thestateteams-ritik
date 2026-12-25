import clsx from "clsx";
import type { CSSProperties } from "react";
import { plans } from "@/content/pricing";
import { CLIPS_PER_BLOCK, CustomPlanCard, PlanCard } from "./PlanCard";

/** All plans. `entrance` lets the cards appear one by one when the page opens. */
export const PlanGrid = ({ entrance }: { entrance?: boolean }) => {
  const enter = entrance && "enter-fade-up motion-safe:delay-[var(--enter-delay)]";
  const delay = (i: number) => ({ "--enter-delay": `${(i + 2) / 10}s` }) as CSSProperties;
  return (
    <>
      <ul className="grid list-none grid-cols-1 gap-gutter p-0 sm:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan, i) => (
          <li key={plan.id} className={clsx(enter)} style={delay(i)}>
            <PlanCard {...plan} />
          </li>
        ))}
        <li className={clsx("col-span-full", enter)} style={delay(plans.length)}>
          <CustomPlanCard />
        </li>
      </ul>
      <p className="text-md mt-fluid-sm text-center text-pretty text-forest-300">
        Monthly plans for India, in Indian rupees. Every small block stands for {CLIPS_PER_BLOCK} finished clips.
      </p>
    </>
  );
};
