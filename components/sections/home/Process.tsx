"use client";

import clsx from "clsx";
import { useSite, useText, useVideoAt } from "@/components/cms/SiteProvider";
import { Button } from "@/components/ui/Button";
import { ClipCard } from "@/components/ui/ClipCard";
import { withCaption } from "@/components/ui/withCaption";

/** How we work: one clip, and the four steps next to it */
export function Process() {
  const { steps } = useSite();
  const text = useText();
  const video = useVideoAt()("home.process");
  return (
    <section className="container-sm my-section">
      <div className={clsx("grid items-center gap-x-fluid-2xl", video && "sm:grid-cols-[auto_minmax(0,1fr)]")}>
        {video && <ClipCard video={video} className="w-[34vw] max-sm:hidden md:w-[25vw] 2xl:w-[22vw]" />}
        <div>
          <h2 className="heading-title max-w-[15ch] text-balance">{withCaption(text("home.process.title"))}</h2>
          <ol className="mt-fluid-md list-none p-0">
            {steps.map((step) => (
              <li key={step.title} className="border-t border-ink-500/15 py-[clamp(0.875rem,1.5vw,1.5rem)]">
                <h3 className="heading-sm leading-tight font-semibold">{step.title}</h3>
                <p className="text-lg mt-1 font-normal text-pretty text-ink-300 max-sm:text-[1rem]">{step.text}</p>
              </li>
            ))}
          </ol>
          <Button href="/how-it-works" variant="white" className="mt-3">
            How It Works
          </Button>
        </div>
      </div>
    </section>
  );
}
