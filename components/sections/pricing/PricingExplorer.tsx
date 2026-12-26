"use client";

import clsx from "clsx";
import { Check } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ActionPanel } from "@/components/ui/ActionPanel";
import { Button } from "@/components/ui/Button";
import { SegmentedControls } from "@/components/ui/SegmentedControls";
import { getStarted } from "@/content/links";
import { clipTiers, customPlanLink, customTier, deliveryModes, monthlyTotal, planDetails, planFacts, planLink, recommendedClips, rupees, tierOf } from "@/content/pricing";
import { prefersReducedMotion } from "@/lib/device";
import { gsap } from "@/lib/gsap";

const MOST_CLIPS = Math.max(...clipTiers);

type Clips = (typeof clipTiers)[number];
type Props = {
  /** The title */
  children: ReactNode;
  /** Who each plan suits and what comes with it, for the pricing page */
  hasDetails?: boolean;
};

/** The plans. Each has its own two delivery times to choose from. */
export const PricingExplorer = ({ children, hasDetails }: Props) => (
  <>
    <header className="mb-fluid-lg">{children}</header>
    <ul className="grid list-none grid-cols-1 gap-gutter p-0 max-sm:gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {clipTiers.map((clips) => (
        <PlanCard key={clips} clips={clips} hasDetails={hasDetails} />
      ))}
    </ul>
    <CustomPlan />
  </>
);

function PlanCard({ clips, hasDetails }: { clips: Clips; hasDetails?: boolean }) {
  const [mode, setMode] = useState(0);
  const total = useRef<HTMLSpanElement>(null);
  const previous = useRef(mode);
  const tier = tierOf(mode, clips);
  const isFeatured = clips === recommendedClips;

  // The price counts to its new value when the delivery time changes
  useEffect(() => {
    if (previous.current === mode) return;
    const count = { value: monthlyTotal(tierOf(previous.current, clips)) };
    previous.current = mode;
    const animation = gsap.to(count, {
      value: monthlyTotal(tierOf(mode, clips)),
      duration: prefersReducedMotion() ? 0 : 0.45,
      ease: "power2.out",
      onUpdate: () => {
        if (total.current) total.current.textContent = rupees(Math.round(count.value));
      },
    });
    return () => void animation.progress(1).kill();
  }, [mode, clips]);

  return (
    <li
      className={clsx(
        "@container relative flex flex-col gap-fluid-sm rounded-lg p-[clamp(1.25rem,1.9vw,2.25rem)]",
        isFeatured ? "bg-ink-500 text-white selection:bg-neutral-300! selection:text-ink-500!" : "bg-white",
      )}
    >
      {isFeatured && (
        <span className="text-sm absolute top-0 left-1/2 -translate-1/2 rounded-full bg-accent px-3.5 py-2 leading-none font-semibold whitespace-nowrap text-ink-500">
          Recommended
        </span>
      )}
      {/* On phones the volume goes to the right of the price, which makes the card lower */}
      <div className="flex flex-col gap-fluid-sm max-sm:flex-row-reverse max-sm:items-center max-sm:justify-between">
        <Volume clips={clips} />
        <div className="min-w-0 max-sm:mr-auto">
          <h3 className="text-lg leading-none font-medium">{clips} clips a month</h3>
          <p className="mt-fluid-xs text-[clamp(2.25rem,20cqi,3.75rem)] leading-none font-bold tracking-[-0.03em] max-sm:text-[2.25rem]">
            <span ref={total}>{rupees(monthlyTotal(tier))}</span>
          </p>
          <p className="heading-sm mt-fluid-xs leading-none font-semibold">{rupees(tier.pricePerClip)} per clip</p>
        </div>
      </div>
      <DeliveryTime clips={clips} mode={mode} onSelect={setMode} />
      {hasDetails && <PlanDetails clips={clips} />}
      <Button
        href={planLink(clips, mode)}
        variant={isFeatured ? "accent" : "ink"}
        fullWidth
        className="mt-auto px-3!"
        aria-label={`Discuss ${clips} clips a month, delivered within ${tier.days} days`}
      >
        Discuss {clips} clips
      </Button>
    </li>
  );
}

/** The switch between the two delivery times of a plan */
const DeliveryTime = ({ clips, mode, onSelect }: { clips: Clips; mode: number; onSelect: (mode: number) => void }) => {
  const isFeatured = clips === recommendedClips;
  return (
    <div>
      <p className="text-md mb-2 leading-none font-normal opacity-75">Delivered within</p>
      <SegmentedControls
        label={`Delivery time for ${clips} clips`}
        selected={mode}
        onSelect={onSelect}
        tabs={deliveryModes.map(({ id, name }, i) => (
          <span key={id} className="flex flex-col items-center gap-1 leading-none">
            <span className="text-md-medium leading-none font-semibold">{tierOf(i, clips).days} days</span>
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

const PlanDetails = ({ clips }: { clips: Clips }) => (
  <div className="flex grow flex-col">
    <p className="text-lg leading-tight font-medium text-pretty">{planDetails[clips].bestFor}</p>
    <p className="text-md mt-1.5 pb-fluid-xs leading-tight font-normal opacity-75">{planDetails[clips].pace}</p>
    {/* At the bottom, so that the lines of all cards are level */}
    <ul className="mt-auto grid list-none gap-2 border-t border-current/15 p-0 pt-fluid-xs">
      {planFacts.map((fact) => (
        <li key={fact} className="text-md flex gap-2 leading-snug font-normal">
          <Check className={clsx("mt-px size-[1.15em] shrink-0", clips === recommendedClips ? "text-accent" : "text-accent-deep")} strokeWidth={2.25} aria-hidden="true" />
          {fact}
        </li>
      ))}
    </ul>
  </div>
);

/** The volume: every filled clip stands for 100 clips a month */
const Volume = ({ clips }: { clips: number }) => (
  // The narrowest phones have no room for it next to the price
  <div className="flex shrink-0 gap-1.5 max-[374px]:hidden" aria-hidden="true">
    {Array.from({ length: MOST_CLIPS / 100 }, (_, i) => (
      <span key={i} className={clsx("aspect-9/16 h-9 rounded-[5px]", i < clips / 100 ? "bg-accent" : "bg-current/12")} />
    ))}
  </div>
);

const CustomPlan = () => (
  <ActionPanel href={customPlanLink} label={getStarted.label}>
    <strong className="font-semibold text-ink-500">{customTier.title}</strong> {customTier.text}
  </ActionPanel>
);
