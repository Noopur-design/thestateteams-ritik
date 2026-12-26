"use client";

import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { withCaption } from "@/components/ui/withCaption";
import { getStarted, viewPricing } from "@/content/links";
import { serviceMedia } from "@/content/media";
import { site } from "@/content/site";

const samples = [serviceMedia.interview.sample, serviceMedia.podcast.sample, serviceMedia.livestream.sample];

/** The last call to action. The contact page does not need it, and the pricing page does not link to itself. */
export function FooterCall() {
  const pathname = usePathname();
  if (pathname === "/get-in-touch") return null;
  return (
    <div className="mb-fluid-md grid items-center gap-x-fluid-xl border-b border-white/15 pb-fluid-md sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="flex flex-col items-start gap-fluid-xs">
        <h2 className="heading-title max-w-[15ch] text-balance">{withCaption("Your next video is already *recorded*.", "green")}</h2>
        <p className="heading-xs max-w-[34ch] text-pretty text-forest-200 max-sm:hidden">{site.description}</p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <Button href={getStarted.href} variant="slate">
            {getStarted.label}
          </Button>
          {pathname !== viewPricing.href && (
            <Button href={viewPricing.href} variant="white">
              {viewPricing.label}
            </Button>
          )}
        </div>
      </div>
      <div className="flex max-sm:hidden" aria-hidden="true">
        {samples.map((video, i) => (
          <div
            key={video.src}
            className="aspect-9/16 w-[9vw] max-w-44 overflow-hidden rounded-md shadow-[0_18px_50px_rgba(6,25,26,0.45)] not-first:-ml-[1.6vw]"
            style={{ rotate: `${(i - 1) * 6}deg`, translate: `0 ${i === 1 ? 0 : 7}%`, zIndex: i === 1 ? 1 : 0 }}
          >
            <InlineVideo video={video} />
          </div>
        ))}
      </div>
    </div>
  );
}
