"use client";

import clsx from "clsx";
import { useLinks } from "@/components/cms/SiteProvider";
import { Button } from "@/components/ui/Button";
import { ClipCard } from "@/components/ui/ClipCard";
import { withCaption } from "@/components/ui/withCaption";
import type { VideoData } from "@/lib/types";

type Props = {
  /** One word can be marked with *stars* */
  title: string;
  text: string;
  /** The WhatsApp message that the first button starts with, so that we know what it is about */
  message?: string;
  /** On the right, or below the text on phones */
  video?: VideoData | null;
};

/** The top of every page below the home page */
export function PageTop({ title, text, message, video }: Props) {
  const { getStarted, viewPricing, whatsappLink } = useLinks();
  return (
    <section className="container-sm pt-safe-header">
      <div className={clsx("grid items-center gap-x-fluid-2xl gap-y-fluid-lg", video && "sm:grid-cols-[minmax(0,1fr)_auto]")}>
        <div className="flex flex-col items-start gap-fluid-sm">
          <h1 className="heading-display text-balance">{withCaption(title)}</h1>
          <p className="heading-xs max-w-[40ch] text-pretty text-ink-300">{text}</p>
          <div className="mt-1 flex flex-wrap gap-2.5">
            <Button href={(message && whatsappLink(message)) || getStarted.href} className="enter-pop motion-safe:delay-200">
              {getStarted.label}
            </Button>
            <Button href={viewPricing.href} variant="white" className="enter-pop motion-safe:delay-300">
              {viewPricing.label}
            </Button>
          </div>
        </div>
        {/* As wide as the screen allows without the clip being cut off at the bottom of a laptop */}
        {video && (
          <ClipCard video={video} className="w-[min(34vw,(100svh-10rem)*0.5625)] max-sm:mx-auto max-sm:w-[68vw] md:w-[min(26vw,(100svh-10rem)*0.5625)]" />
        )}
      </div>
    </section>
  );
}
