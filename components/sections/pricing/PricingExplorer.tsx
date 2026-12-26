"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Media } from "@/components/ui/Media";
import { SegmentedControls } from "@/components/ui/SegmentedControls";
import { getStarted } from "@/content/links";
import { portfolioMedia } from "@/content/media";
import { clipTiers, customTier, deliveryModes, monthlyTotal, planLink, recommendedClips, rupees, savingOf, tierOf } from "@/content/pricing";
import { prefersReducedMotion } from "@/lib/device";
import { gsap } from "@/lib/gsap";

/** Each picture on a card stands for this many clips a month */
const CLIPS_PER_PICTURE = 100;
const pictures = [portfolioMedia[9], portfolioMedia[2], portfolioMedia[5], portfolioMedia[14], portfolioMedia[6]];

/** The plans, with a switch between the two delivery speeds */
export const PricingExplorer = ({ children }: { /** The title, next to the switch */ children: ReactNode }) => {
  const [mode, setMode] = useState(0);
  return (
    <>
      <header className="mb-fluid-lg flex flex-wrap items-end justify-between gap-x-fluid-lg gap-y-fluid-sm">
        {children}
        <SegmentedControls
          label="Delivery speed"
          selected={mode}
          onSelect={setMode}
          tabs={deliveryModes.map(({ name, days }) => (
            <span key={name} className="flex flex-col items-center leading-tight">
              <span className="text-md-medium">{name}</span>
              <span className="text-sm font-normal opacity-75">{days} days</span>
            </span>
          ))}
          className="max-sm:w-full"
          trackClassName="w-full bg-white"
          tabClassName="grow px-7 text-forest-500 aria-selected:text-white"
        />
      </header>
      <ul className="grid list-none grid-cols-1 gap-gutter p-0 max-sm:gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {clipTiers.map((clips) => (
          <PlanCard key={clips} clips={clips} mode={mode} />
        ))}
      </ul>
      <CustomPlan />
    </>
  );
};

function PlanCard({ clips, mode }: { clips: number; mode: number }) {
  const total = useRef<HTMLSpanElement>(null);
  const previous = useRef(mode);
  const tier = tierOf(mode, clips);
  const saving = savingOf(mode, clips);
  const isFeatured = clips === recommendedClips;

  // The price counts to its new value when the delivery speed changes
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
        isFeatured ? "bg-forest-500 text-white selection:bg-neutral-300! selection:text-forest-500!" : "bg-white",
      )}
    >
      {/* On phones the pictures go to the right of the price, which halves the height of the card */}
      <div className="flex flex-col gap-fluid-sm max-sm:flex-row-reverse max-sm:justify-between">
        <div className="flex items-start justify-between max-sm:flex-col max-sm:items-end max-sm:gap-3">
          <div className="max-sm:order-2">
            <Pile count={clips / CLIPS_PER_PICTURE} />
          </div>
          <div className="flex flex-col items-end gap-1.5 max-sm:flex-row">
            {isFeatured && <Tag className="bg-gold">Recommended</Tag>}
            {saving > 0 && <Tag className={isFeatured ? "bg-white/15 text-white!" : "bg-neutral-300"}>Save {saving}%</Tag>}
          </div>
        </div>
        <div>
          <h3 className="heading-sm leading-none font-semibold">{clips} clips</h3>
          <p className="mt-fluid-xs text-[clamp(2.125rem,15.5cqi,3.5rem)] leading-none font-bold tracking-[-0.045em] tabular-nums max-sm:text-[2.125rem]">
            <span ref={total}>{rupees(monthlyTotal(tier))}</span>
          </p>
          <p className={clsx("text-md mt-2", isFeatured ? "text-forest-200" : "text-forest-300")}>a month, {rupees(tier.pricePerClip)} per clip</p>
        </div>
      </div>
      <Button
        href={planLink(clips, deliveryModes[mode])}
        variant={isFeatured ? "slate" : "grey"}
        fullWidth
        className="mt-auto"
        aria-label={`Choose ${clips} clips a month`}
      >
        Choose {clips}
      </Button>
    </li>
  );
}

const Tag = ({ className, children }: { className: string; children: ReactNode }) => (
  <span className={clsx("text-sm rounded-full px-2.5 py-1.5 leading-none font-semibold whitespace-nowrap text-forest-500", className)}>{children}</span>
);

/** The volume as a pile of clips */
const Pile = ({ count }: { count: number }) => (
  <div className="flex h-[4.75rem] pl-1 max-sm:h-14" aria-hidden="true">
    {pictures.slice(0, count).map((image, i) => (
      <div
        key={image.src}
        className="aspect-9/16 h-full shrink-0 overflow-hidden rounded-[7px] shadow-[0_4px_14px_rgba(6,25,26,0.25)] not-first:-ml-6 max-sm:not-first:-ml-5"
        style={{ rotate: `${(i % 2 ? 1 : -1) * 4}deg` }}
      >
        <Media image={image} sizes="60px" className="size-full" />
      </div>
    ))}
  </div>
);

const CustomPlan = () => (
  <div className="mt-gutter flex flex-wrap items-center justify-between gap-x-fluid-lg gap-y-4 rounded-lg bg-white px-[clamp(1.25rem,1.9vw,2.25rem)] py-fluid-sm max-sm:mt-3">
    <p className="heading-xs text-pretty text-forest-300">
      <strong className="font-semibold text-forest-500">{customTier.clips} clips?</strong> {customTier.text}
    </p>
    <Button href={planLink("custom")} variant="grey" className="max-sm:w-full">
      {getStarted.label}
    </Button>
  </div>
);
