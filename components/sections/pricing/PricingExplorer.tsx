"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { SegmentedControls } from "@/components/ui/SegmentedControls";
import { contactTeam, getStarted } from "@/content/links";
import { clipTiers, customTier, deliveryModes, monthlyTotal, planLink, recommendedClips, rupees, tierOf } from "@/content/pricing";
import { gsap } from "@/lib/gsap";

const CLIPS_PER_BLOCK = 10;
const MAX_BLOCKS = Math.max(...clipTiers) / CLIPS_PER_BLOCK;

/** The pricing experience: a Standard / Priority delivery switch with prices that animate as it changes. */
export const PricingExplorer = () => {
  const [mode, setMode] = useState(0);
  const dm = deliveryModes[mode];
  return (
    <div className="flex flex-col items-center gap-fluid-lg">
      <div className="flex flex-col items-center gap-fluid-sm text-center">
        <SegmentedControls
          label="Delivery speed"
          selected={mode}
          onSelect={setMode}
          tabs={deliveryModes.map((m) => (
            <span key={m.id} className="flex items-center gap-2">
              {m.name}
              <span className="text-sm rounded-full bg-current/10 px-2 py-0.5 font-medium">{m.days} days</span>
            </span>
          ))}
          className="w-full max-w-md"
          trackClassName="w-full bg-neutral-500"
          indicatorClassName="bg-forest-500"
          tabClassName="grow px-5 text-forest-500 aria-selected:text-white"
        />
        <p className="text-md text-forest-300">{dm.tagline} The more clips you order, the less each one costs.</p>
      </div>

      <ul className="grid w-full list-none grid-cols-1 gap-gutter p-0 sm:grid-cols-2 xl:grid-cols-4">
        {clipTiers.map((clips) => (
          <TierCard key={clips} clips={clips} mode={mode} featured={clips === recommendedClips} />
        ))}
      </ul>

      <CustomCard />

      <p className="text-md text-center text-pretty text-forest-300">Monthly plans for India, in Indian rupees. Prices update with the delivery speed you choose.</p>
    </div>
  );
};

function TierCard({ clips, mode, featured }: { clips: number; mode: number; featured?: boolean }) {
  const totalRef = useRef<HTMLSpanElement>(null);
  const perRef = useRef<HTMLSpanElement>(null);
  const prev = useRef(mode);
  const dm = deliveryModes[mode];
  const tier = tierOf(mode, clips);

  useEffect(() => {
    const from = tierOf(prev.current, clips);
    prev.current = mode;
    const proxy = { total: monthlyTotal(from), per: from.pricePerClip };
    const anim = gsap.to(proxy, {
      total: monthlyTotal(tier),
      per: tier.pricePerClip,
      duration: 0.45,
      ease: "power2.out",
      onUpdate: () => {
        if (totalRef.current) totalRef.current.textContent = rupees(Math.round(proxy.total));
        if (perRef.current) perRef.current.textContent = rupees(Math.round(proxy.per));
      },
    });
    return () => {
      anim.kill();
    };
  }, [mode, clips, tier]);

  const dark = featured;
  return (
    <li
      className={clsx(
        "relative flex h-full flex-col gap-fluid-md overflow-hidden rounded-lg p-fluid-md pt-[calc(var(--spacing-fluid-md)+6px)]",
        dark ? "bg-forest-500 text-white shadow-[0_18px_50px_rgba(33,27,89,0.22)]" : "bg-white text-forest-500 ring-1 ring-grey-300",
      )}
    >
      {/* Colour strip in the delivery-mode accent */}
      <span className="absolute inset-x-0 top-0 h-1.5 transition-colors duration-300" style={{ backgroundColor: dm.accent }} aria-hidden="true" />
      {featured && (
        <span className="text-sm absolute top-4 right-0 rotate-3 rounded-l-full bg-coral px-3 py-1 font-semibold tracking-wide text-white uppercase">
          Recommended
        </span>
      )}
      <div className="flex items-end justify-between gap-2">
        <h3 className="heading-md font-semibold">{clips} clips</h3>
        <span
          className="text-sm rounded-full px-2.5 py-1 font-semibold whitespace-nowrap text-forest-500 transition-colors duration-300"
          style={{ backgroundColor: dm.accent }}
        >
          {dm.days}-day
        </span>
      </div>
      <Blocks count={clips / CLIPS_PER_BLOCK} accent={dm.accent} />
      <div className={clsx("mt-auto border-t pt-fluid-sm", dark ? "border-white/20" : "border-grey-300")}>
        <p className="flex flex-wrap items-end gap-x-2">
          <span ref={totalRef} className="heading-xl tabular-nums">
            {rupees(monthlyTotal(tier))}
          </span>
          <span className={clsx("text-md mb-1.5", dark ? "text-forest-200" : "text-forest-300")}>per month</span>
        </p>
        <p className={clsx("text-lg mt-1", dark ? "text-forest-200" : "text-forest-300")}>
          <span ref={perRef} className="tabular-nums">
            {rupees(tier.pricePerClip)}
          </span>{" "}
          per clip
        </p>
      </div>
      <Button href={planLink(clips)} variant={dark ? "white" : "forest"} fullWidth aria-label={`${getStarted.label} with ${clips} clips a month`}>
        <span>{getStarted.label}</span>
      </Button>
    </li>
  );
}

/** The volume as a pile of small vertical clips, tinted to the delivery mode. */
const Blocks = ({ count, accent }: { count: number; accent: string }) => (
  <div className="grid max-w-60 grid-cols-10 gap-1" aria-hidden="true">
    {Array.from({ length: MAX_BLOCKS }, (_, i) => (
      <span
        key={i}
        className={clsx("aspect-9/16 rounded-[3px] transition-colors duration-300", i < MAX_BLOCKS - count && "invisible max-sm:hidden")}
        style={{ backgroundColor: accent }}
      />
    ))}
  </div>
);

const CustomCard = () => (
  <article className="dark flex w-full flex-col justify-between gap-fluid-lg rounded-lg bg-forest-500 p-fluid-md text-white selection:bg-neutral-300! selection:text-forest-500! md:flex-row md:items-end">
    <div className="max-w-[40ch]">
      <h3 className="heading-md">
        {customTier.clips} <span className="text-slate">clips</span>
      </h3>
      <p className="text-lg mt-fluid-xs text-pretty text-forest-200">{customTier.text}</p>
    </div>
    <div className="shrink-0">
      <p className="heading-md mb-fluid-sm font-semibold">{customTier.label} pricing</p>
      <Button href={planLink("custom")} variant="slate" className="max-md:w-full">
        <span>{contactTeam.label}</span>
      </Button>
    </div>
  </article>
);
