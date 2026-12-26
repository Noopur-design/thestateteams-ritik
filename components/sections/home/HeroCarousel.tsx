import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SplitLines } from "@/components/ui/SplitLines";
import { allServices, getStarted } from "@/content/links";
import { HeroSlider } from "./hero/HeroSlider";
import { CaptionsScene, GamingScene, PromptScene, StyleScene } from "./hero/scenes";
import { stories } from "./hero/stories";

/** The top of the home page: title, buttons and the carousel with four stories. The clips in it are listed in content/media.ts. */
export const HeroCarousel = () => (
  <div className="mb-fluid-4xl pt-safe-header">
    <div className="container-sm flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex flex-col items-start gap-5">
        <Badge variant="outline" className="border-slate! enter-pop text-sm uppercase max-sm:text-[11px]">
          AI-Powered Short-Form Content Production
        </Badge>
        <SplitLines>
          <h1 className="heading-2xl max-w-[15ch] text-balance">
            Turn Long Videos Into <span className="text-slate">More Content.</span>
          </h1>
        </SplitLines>
      </div>
      <div className="flex flex-col items-start gap-5">
        <p className="enter-fade-up heading-xs max-w-[42ch] text-balance text-forest-300">
          Transform podcasts, interviews, livestreams and <span className="whitespace-nowrap">long-form</span> videos into engaging{" "}
          <span className="whitespace-nowrap">short-form</span> content at scale.
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button href={getStarted.href} className="enter-pop motion-safe:delay-200">
            {getStarted.label}
          </Button>
          <Button href={allServices.href} variant="white" className="enter-pop motion-safe:delay-300">
            Explore Our Services
          </Button>
        </div>
      </div>
    </div>
    <div className="md:container-sm mt-fluid-md max-lg:mt-fluid-3xl">
      <HeroSlider>
        <Slide slot="current">
          <StyleScene />
        </Slide>
        <Slide slot="next">
          <PromptScene />
        </Slide>
        <Slide>
          <CaptionsScene />
        </Slide>
        <Slide slot="prev">
          <GamingScene />
        </Slide>
      </HeroSlider>
    </div>
  </div>
);

/** A slide with the progress bars of all stories at the top. HeroCarousel.behaviour changes the slot, which decides the place and size. */
const Slide = ({ slot, children }: { slot?: "prev" | "current" | "next"; children: ReactNode }) => (
  <div
    data-hero-carousel-slide=""
    data-slot={slot}
    hidden={!slot}
    className="group/slide relative aspect-447/782 w-[55cqi] shrink-0 cursor-pointer overflow-hidden rounded-md bg-neutral-500 in-data-dragging:cursor-grabbing in-data-dragging:**:cursor-grabbing data-[slot=current]:order-2 data-[slot=current]:w-[70cqi] data-[slot=current]:cursor-grab data-[slot=next]:order-3 data-[slot=prev]:order-1 motion-safe:in-data-[intro=pending]:-translate-x-[20vw] motion-safe:in-data-[intro=pending]:opacity-0 xs:w-[45cqi] xs:data-[slot=current]:w-[60cqi] sm:aspect-9/13 sm:w-[25cqi] sm:data-[slot=current]:aspect-447/782 sm:data-[slot=current]:w-[30cqi] md:w-[20cqi] md:rounded-lg md:data-[slot=current]:w-[26cqi]"
  >
    {children}
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex gap-4 px-5 pt-5 opacity-0 transition-opacity duration-300 in-data-story-visible:opacity-100">
      {stories.map(({ phrase }) => (
        <div key={phrase} className="relative h-0.5 min-w-0 flex-1 overflow-hidden rounded-[5px] bg-black/40">
          <div data-story-bar="" className="absolute inset-0 origin-left scale-x-0 bg-white" />
        </div>
      ))}
    </div>
    {/* The edges of the slide in front go to the previous and next slide */}
    {["left-0", "right-0"].map((side, i) => (
      <div
        key={side}
        data-hero-edge={i === 0 ? "prev" : "next"}
        className={`pointer-events-none absolute inset-y-0 z-20 w-1/9 cursor-pointer group-data-[slot=current]/slide:pointer-events-auto ${side}`}
        aria-hidden="true"
      />
    ))}
  </div>
);
