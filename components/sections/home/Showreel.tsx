import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { allServices } from "@/content/links";
import { HeroVideo } from "./hero/HeroVideo";

const Spark = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="-1.2 -1.2 2.4 2.4" fill="none" aria-hidden="true">
    <path d="M.78-1.02Q.81-.81 1.02-.78Q.81-.75.78-.54Q.75-.75.54-.78Q.75-.81.78-1.02Z" transform="scale(1.1)" fill="currentColor" />
  </svg>
);

/** A dedicated showreel band: the real clip in a branded vertical frame, ringed with editing stickers. */
export const Showreel = () => (
  <section className="container-sm my-fluid-4xl md:my-fluid-5xl">
    <div className="grid items-center gap-fluid-2xl md:grid-cols-[1fr_0.82fr] md:gap-gutter">
      <div className="flex flex-col items-start gap-fluid-md">
        <Badge variant="outline" className="border-slate! text-sm uppercase">
          Showreel
        </Badge>
        <h2 className="heading-xl max-w-[15ch] text-pretty text-forest-500">
          See what <span className="text-slate">more content</span> looks like.
        </h2>
        <p className="text-lg max-w-[44ch] text-pretty text-forest-300">
          One long recording becomes a batch of short, vertical clips — made for Instagram Reels, YouTube Shorts and TikTok. Press play.
        </p>
        <Button href={allServices.href} variant="white">
          <span>Explore Our Services</span>
        </Button>
      </div>

      <div className="c-hero_stage">
        <div className="c-hero_frame" data-scroll="" data-scroll-speed="-0.04">
          <HeroVideo />
          <span className="c-hero_corner c-hero_corner--tl" aria-hidden="true" />
          <span className="c-hero_corner c-hero_corner--br" aria-hidden="true" />
        </div>
        <span className="c-hero_sticker c-hero_sticker--rec" aria-hidden="true">
          <span className="c-hero_rec-dot" /> REC
        </span>
        <span className="c-hero_sticker c-hero_sticker--ratio" aria-hidden="true">
          9:16
        </span>
        <span className="c-hero_sticker c-hero_sticker--caption" aria-hidden="true">
          <Spark className="c-hero_caption-spark" />
          Auto-captions
        </span>
        <Spark className="c-hero_spark c-hero_spark--1" />
        <Spark className="c-hero_spark c-hero_spark--2" />
      </div>
    </div>
  </section>
);
