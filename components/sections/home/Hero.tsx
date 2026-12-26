import { Button } from "@/components/ui/Button";
import { ChangingCaption } from "@/components/ui/ChangingCaption";
import type { CaptionColor } from "@/components/ui/caption-colors";
import { getStarted, viewPricing } from "@/content/links";
import { ClipReel } from "./ClipReel";

const words = ["videos", "podcasts", "interviews", "streams", "lessons"];
const colors: CaptionColor[] = ["gold", "green", "lavender", "orange", "aqua"];

/** The top of the home page: what we do in one sentence, and the clips themselves */
export const Hero = () => (
  <section className="overflow-x-clip pt-safe-header">
    <div className="container-sm flex flex-col items-center gap-fluid-sm text-center">
      <h1 className="heading-display max-sm:max-w-[11ch] max-sm:text-balance">
        Turn long <ChangingCaption words={words} colors={colors} /> <br className="max-sm:hidden" />
        into hundreds of clips.
      </h1>
      <p className="heading-xs enter-fade max-w-[46ch] text-balance text-forest-300">
        An editing agency that finds the best moments in your recordings and cuts them into Reels, Shorts and TikToks.
      </p>
      <div className="mt-1 flex flex-wrap justify-center gap-2.5">
        <Button href={getStarted.href} className="enter-pop motion-safe:delay-200">
          {getStarted.label}
        </Button>
        <Button href={viewPricing.href} variant="white" className="enter-pop motion-safe:delay-300">
          {viewPricing.label}
        </Button>
      </div>
    </div>
    <div className="mt-fluid-lg">
      <ClipReel />
    </div>
  </section>
);
