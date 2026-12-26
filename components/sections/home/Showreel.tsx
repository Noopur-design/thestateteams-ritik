import { Button } from "@/components/ui/Button";
import { allServices } from "@/content/links";
import { HeroVideo } from "./hero/HeroVideo";

/** A plain, confident showreel band: the real clip in a bold vertical frame, with the message beside it. */
export const Showreel = () => (
  <section className="container-sm my-fluid-4xl md:my-fluid-5xl">
    <div className="grid items-center gap-fluid-2xl md:grid-cols-2 md:gap-fluid-4xl">
      <div className="flex flex-col items-start gap-fluid-md">
        <h2 className="heading-xl max-w-[18ch] text-pretty text-forest-500">Watch one long video turn into a batch of short clips.</h2>
        <p className="text-lg max-w-[42ch] text-pretty text-forest-300">
          Press play to see the vertical, captioned clips we make for Instagram Reels, YouTube Shorts and TikTok.
        </p>
        <Button href={allServices.href} variant="white">
          <span>Explore Our Services</span>
        </Button>
      </div>
      <div className="flex justify-center md:justify-end">
        <div className="c-showreel_frame" data-scroll="" data-scroll-speed="-0.03">
          <HeroVideo />
        </div>
      </div>
    </div>
  </section>
);
