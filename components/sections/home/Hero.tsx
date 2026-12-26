"use client";

import { useIsShown, useLinks, useSite, useText } from "@/components/cms/SiteProvider";
import { Button } from "@/components/ui/Button";
import { ChangingCaption } from "@/components/ui/ChangingCaption";
import { ClipReel } from "./ClipReel";
import { PauseButton } from "./PauseButton";

/** The top of the home page: what we do in one sentence, and the clips themselves */
export function Hero() {
  const { heroWords, reel } = useSite();
  const { getStarted, viewPricing } = useLinks();
  const text = useText();
  const hasReel = useIsShown()("home.reel") && reel.length > 0;
  return (
    <section className="overflow-x-clip pt-safe-header">
      <div className="container-sm flex flex-col items-center gap-fluid-sm text-center">
        <h1 className="heading-display max-sm:text-[min(9.7vw,3.25rem)]">
          {text("home.hero.line1")} <ChangingCaption key={heroWords.join()} words={heroWords} />
          <span className="block text-balance">{text("home.hero.line2")}</span>
        </h1>
        <p className="heading-xs enter-fade max-w-[46ch] text-balance text-ink-300">{text("home.hero.text")}</p>
        <div className="mt-1 flex flex-wrap justify-center gap-2.5">
          <Button href={getStarted.href} className="enter-pop motion-safe:delay-200">
            {getStarted.label}
          </Button>
          <Button href={viewPricing.href} variant="white" className="enter-pop motion-safe:delay-300">
            {viewPricing.label}
          </Button>
        </div>
      </div>
      {hasReel && (
        <>
          <div className="mt-fluid-lg">
            <ClipReel />
          </div>
          {/* In the hollow under the middle of the arc */}
          <div className="relative z-10 -mt-12 max-sm:-mt-6">
            <PauseButton />
          </div>
        </>
      )}
    </section>
  );
}
