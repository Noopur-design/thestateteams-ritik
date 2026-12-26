import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SplitLines } from "@/components/ui/SplitLines";
import { allServices, getStarted } from "@/content/links";
import { HeroVideo } from "./hero/HeroVideo";

const Spark = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="-1.2 -1.2 2.4 2.4" fill="none" aria-hidden="true">
    <path d="M.78-1.02Q.81-.81 1.02-.78Q.81-.75.78-.54Q.75-.75.54-.78Q.75-.81.78-1.02Z" transform="scale(1.1)" fill="currentColor" />
  </svg>
);

/** The home hero: a kinetic headline on the left, the showreel in a branded clip-frame on the right, ringed with editing stickers. */
export const HeroShowreel = () => (
  <section className="c-hero pt-safe-header">
    <div className="container-sm grid items-center gap-fluid-2xl lg:grid-cols-[1.05fr_0.95fr] lg:gap-gutter">
      <div className="flex flex-col items-start gap-fluid-md">
        <Badge variant="outline" className="border-slate! enter-pop text-sm uppercase max-sm:text-[11px]">
          AI-Powered Short-Form Content Production
        </Badge>
        <SplitLines>
          <h1 className="heading-2xl max-w-[16ch] text-balance text-forest-500">
            Turn Long Videos Into <span className="text-slate">More Content.</span>
          </h1>
        </SplitLines>
        <p className="enter-fade-up text-lg max-w-[46ch] text-pretty text-forest-300 motion-safe:delay-150">
          We help creators, brands and agencies transform <span className="whitespace-nowrap">long-form</span> videos into high-quality{" "}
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

      <div className="c-hero_stage enter-fade motion-safe:delay-200" data-hero-carousel="">
        <div className="c-hero_frame" data-scroll="" data-scroll-speed="-0.04">
          <HeroVideo />
          <span className="c-hero_corner c-hero_corner--tl" aria-hidden="true" />
          <span className="c-hero_corner c-hero_corner--br" aria-hidden="true" />
        </div>

        {/* Floating 2D editing stickers */}
        <span className="c-hero_sticker c-hero_sticker--rec" data-scroll="" data-scroll-speed="0.08" aria-hidden="true">
          <span className="c-hero_rec-dot" /> REC
        </span>
        <span className="c-hero_sticker c-hero_sticker--ratio" data-scroll="" data-scroll-speed="0.12" aria-hidden="true">
          9:16
        </span>
        <span className="c-hero_sticker c-hero_sticker--caption" data-scroll="" data-scroll-speed="0.06" aria-hidden="true">
          <Spark className="c-hero_caption-spark" />
          Auto-captions
        </span>
        <div className="c-hero_scrub" aria-hidden="true">
          <span className="c-hero_scrub-head" />
        </div>
        <Spark className="c-hero_spark c-hero_spark--1" />
        <Spark className="c-hero_spark c-hero_spark--2" />
      </div>
    </div>
  </section>
);
