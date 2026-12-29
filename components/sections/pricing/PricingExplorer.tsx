"use client";

import clsx from "clsx";
import { Check } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLinks, useSite } from "@/components/cms/SiteProvider";
import { ActionPanel } from "@/components/ui/ActionPanel";
import { Button } from "@/components/ui/Button";
import { SegmentedControls } from "@/components/ui/SegmentedControls";
import { clipsOf, daysOf, monthlyTotal, rupees, type Speed } from "@/lib/cms/pricing";
import type { Plan, Trial } from "@/lib/cms/types";
import { prefersReducedMotion } from "@/lib/device";
import { gsap } from "@/lib/gsap";

/** How many bars show the volume of a plan. The largest plan fills all of them. */
const BARS = 5;
const columns: Record<number, string> = {
  1: "",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
  6: "sm:grid-cols-2 md:grid-cols-3",
};
/** The columns of so many plans, the trial included */
export const planColumns = (count: number) => columns[count] ?? "sm:grid-cols-2 lg:grid-cols-3";
const card = "@container relative flex flex-col gap-fluid-sm rounded-lg p-[clamp(1.25rem,1.9vw,2.25rem)]";
/** On phones the volume goes to the right of the price, which makes the card lower */
const cardTop = "flex flex-col gap-fluid-sm max-sm:flex-row-reverse max-sm:items-center max-sm:justify-between";
const amount = "mt-fluid-xs text-[clamp(2.25rem,20cqi,3.75rem)] leading-none font-bold tracking-[-0.03em] max-sm:text-[2.25rem]";

type Props = {
  /** The title */
  children: ReactNode;
  /** Who each plan suits and what comes with it, for the pricing page */
  hasDetails?: boolean;
};

/** The trial and the plans. Each plan has its own two delivery times to choose from. */
export function PricingExplorer({ children, hasDetails }: Props) {
  const { trial, plans, customTitle, customText } = useSite().pricing;
  const { customPlanLink, getStarted } = useLinks();
  return (
    <>
      <header className="mb-fluid-lg">{children}</header>
      <ul className={clsx("grid list-none grid-cols-1 gap-gutter p-0 max-sm:gap-3", planColumns(plans.length + (trial.isOn ? 1 : 0)))}>
        {trial.isOn && <TrialCard trial={trial} hasDetails={hasDetails} />}
        {plans.map((plan, i) => (
          <PlanCard key={i} plan={plan} hasDetails={hasDetails} />
        ))}
      </ul>
      {customTitle && (
        <ActionPanel href={customPlanLink} label={getStarted.label}>
          <strong className="font-semibold text-ink-500">{customTitle}</strong> {customText}
        </ActionPanel>
      )}
    </>
  );
}

function PlanCard({ plan, hasDetails }: { plan: Plan; hasDetails?: boolean }) {
  const [mode, setMode] = useState<Speed>(0);
  const { planLink } = useLinks();
  const { facts } = useSite().pricing;
  const { clips, days, prices, isRecommended: isFeatured } = plan;
  const total = useRef<HTMLSpanElement>(null);
  const previous = useRef(mode);

  // The price counts to its new value when the delivery time changes
  useEffect(() => {
    if (previous.current === mode) return;
    const count = { value: monthlyTotal(plan, previous.current) };
    previous.current = mode;
    const animation = gsap.to(count, {
      value: monthlyTotal(plan, mode),
      duration: prefersReducedMotion() ? 0 : 0.45,
      ease: "power2.out",
      onUpdate: () => {
        if (total.current) total.current.textContent = rupees(Math.round(count.value));
      },
    });
    return () => void animation.progress(1).kill();
  }, [mode, plan]);

  return (
    <li className={clsx(card, isFeatured ? "bg-ink-500 text-white selection:bg-neutral-300! selection:text-ink-500!" : "bg-white")}>
      {isFeatured && (
        <span className="text-sm absolute top-0 left-1/2 -translate-1/2 rounded-full bg-accent px-3.5 py-2 leading-none font-semibold whitespace-nowrap text-ink-500">
          Recommended
        </span>
      )}
      <div className={cardTop}>
        <Volume plan={plan} />
        <div className="min-w-0 max-sm:mr-auto">
          <h3 className="text-lg leading-none font-medium">{clips} clips a month</h3>
          <p className={amount}>
            <span ref={total}>{rupees(monthlyTotal(plan, mode))}</span>
          </p>
          <p className="heading-sm mt-fluid-xs leading-none font-semibold">{rupees(prices[mode])} per clip</p>
        </div>
      </div>
      <DeliveryTime plan={plan} mode={mode} onSelect={setMode} />
      {hasDetails && <PlanDetails plan={plan} facts={facts} />}
      <Button
        href={planLink(clips, mode)}
        variant={isFeatured ? "accent" : "ink"}
        fullWidth
        className="mt-auto px-3!"
        aria-label={`Discuss ${clips} clips a month, delivered within ${daysOf(days[mode])}`}
      >
        Discuss {clips} clips
      </Button>
    </li>
  );
}

/** A few clips to see our work first. It is paid once and has one delivery time, so there is nothing to switch. */
function TrialCard({ trial, hasDetails }: { trial: Trial; hasDetails?: boolean }) {
  const { trialLink } = useLinks();
  const { clips, price, days, note } = trial;
  return (
    <li className={clsx(card, "bg-accent-soft")}>
      <div className={cardTop}>
        <span className="text-md flex h-9 shrink-0 items-center self-start rounded-full bg-accent px-4 leading-none font-semibold max-sm:self-center">
          Trial
        </span>
        <div className="min-w-0 max-sm:mr-auto">
          <h3 className="text-lg leading-none font-medium">{clipsOf(clips)} to try us</h3>
          <p className={amount}>{rupees(price)}</p>
          <p className="heading-sm mt-fluid-xs leading-none font-semibold">One payment, no plan</p>
        </div>
      </div>
      <div>
        <p className={deliveryTitle}>Delivered within</p>
        <p className="flex flex-col items-center gap-1 rounded-full bg-white px-4 py-3 text-center leading-none">
          <span className="text-md-medium leading-none font-semibold">{daysOf(days)}</span>
          <span className="text-sm leading-none font-normal opacity-75">{note}</span>
        </p>
      </div>
      {hasDetails && <PlanDetails plan={trial} facts={trial.facts} />}
      <Button href={trialLink} variant="ink" fullWidth className="mt-auto px-3!">
        Try {clipsOf(clips)}
      </Button>
    </li>
  );
}

const deliveryTitle = "text-md mb-2 leading-none font-normal opacity-75";

/** The switch between the two delivery times of a plan */
const DeliveryTime = ({ plan: { clips, days, isRecommended: isFeatured }, mode, onSelect }: { plan: Plan; mode: Speed; onSelect: (mode: Speed) => void }) => {
  const { speeds } = useSite().pricing;
  return (
    <div>
      <p className={deliveryTitle}>Delivered within</p>
      <SegmentedControls
        label={`Delivery time for ${clips} clips`}
        selected={mode}
        onSelect={(index) => onSelect(index as Speed)}
        tabs={speeds.map((name, i) => (
          <span key={i} className="flex flex-col items-center gap-1 leading-none">
            <span className="text-md-medium leading-none font-semibold">{daysOf(days[i])}</span>
            <span className="text-sm leading-none font-normal opacity-75">{name}</span>
          </span>
        ))}
        className="w-full"
        trackClassName={clsx("w-full", isFeatured ? "bg-white/12" : "bg-neutral-300")}
        indicatorClassName={isFeatured ? "bg-white" : "bg-ink-500"}
        tabClassName={clsx("flex-1 px-2", isFeatured ? "text-white! aria-selected:text-ink-500!" : "aria-selected:text-white!")}
      />
    </div>
  );
};

const PlanDetails = ({ plan: { bestFor, pace, isRecommended }, facts }: { plan: Pick<Plan, "bestFor" | "pace" | "isRecommended">; facts: string[] }) => (
  <div className="flex grow flex-col">
    <p className="text-lg leading-tight font-medium text-pretty">{bestFor}</p>
    <p className="text-md mt-1.5 pb-fluid-xs leading-tight font-normal opacity-75">{pace}</p>
    {/* At the bottom, so that the lines of all cards are level */}
    <ul className="mt-auto grid list-none gap-2 border-t border-current/15 p-0 pt-fluid-xs">
      {facts.map((fact) => (
        <li key={fact} className="text-md flex gap-2 leading-snug font-normal">
          <Check className={clsx("mt-px size-[1.15em] shrink-0", isRecommended ? "text-accent" : "text-accent-deep")} strokeWidth={2.25} aria-hidden="true" />
          {fact}
        </li>
      ))}
    </ul>
  </div>
);

/** The volume, compared with the largest plan */
const Volume = ({ plan }: { plan: Plan }) => {
  const most = Math.max(...useSite().pricing.plans.map(({ clips }) => clips));
  const filled = Math.max(0.25, (plan.clips / most) * BARS);
  return (
    // Narrow phones, and phones with large text, have no room for it next to the price
    <div className="flex shrink-0 gap-1.5 max-sm:@max-[18.25rem]:hidden" aria-hidden="true">
      {Array.from({ length: BARS }, (_, i) => (
        <span key={i} className="aspect-9/16 h-9 overflow-hidden rounded-[5px] bg-current/12">
          <span className="block h-full bg-accent" style={{ width: `${Math.min(1, Math.max(0, filled - i)) * 100}%` }} />
        </span>
      ))}
    </div>
  );
};
