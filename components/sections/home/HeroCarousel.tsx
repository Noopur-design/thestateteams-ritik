import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { SplitLines } from "@/components/ui/SplitLines";
import { HeroSlider } from "./hero/HeroSlider";
import { AdsScene, BrandScene, CaptionsScene, PromptScene } from "./hero/scenes";
import { stories } from "./hero/stories";

/** The top of the home page: title, buttons and the carousel with four stories */
export const HeroCarousel = () => (
  <div className="mb-fluid-4xl pt-safe-header">
    <div className="container-sm flex flex-col items-start gap-5">
      <SplitLines>
        <h1 className="heading-2xl max-md:max-w-[18ch] md:max-w-[14ch]">Create more. Edit less. Stay on brand.</h1>
      </SplitLines>
      <div className="flex flex-wrap items-center gap-2.5">
        <Button href="https://app.slateteams.com/onboarding" className="enter-pop motion-safe:delay-200">
          Start for free
        </Button>
        <Button href="/get-in-touch" variant="white" className="enter-pop motion-safe:delay-300">
          Request a demo
        </Button>
      </div>
    </div>
    <div className="md:container-sm mt-fluid-md max-lg:mt-fluid-3xl">
      <HeroSlider>
        <Slide slot="current">
          <BrandScene />
        </Slide>
        <Slide slot="next">
          <PromptScene />
        </Slide>
        <Slide>
          <CaptionsScene />
        </Slide>
        <Slide slot="prev">
          <AdsScene />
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
