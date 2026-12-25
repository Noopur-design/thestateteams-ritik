import { InlineVideo } from "@/components/ui/InlineVideo";
import { Media } from "@/components/ui/Media";
import { homeMedia } from "@/content/media";
import { site } from "@/content/site";

/** The output format: a hand holding a phone with a clip playing on it, and our icon floating next to it */
export function PhoneClip() {
  return (
    <div className="container-sm my-fluid-4xl">
      <div className="grid grid-cols-14 items-center gap-gutter">
        <div className="col-start-1 col-end-3 max-md:hidden">
          <div className="mt-[10%] translate-x-[-45%]">
            <div data-scroll="" data-scroll-speed="0.1">
              {/* An SVG with a small twinkle in it, which next/image would freeze */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={site.icon} alt="" width={512} height={512} loading="lazy" className="block aspect-square w-full" />
            </div>
          </div>
        </div>

        <div className="col-span-full md:col-start-6 md:col-end-14">
          <div className="relative aspect-1638/1928 overflow-hidden rounded-lg">
            {/* The picture has a hole where the phone's screen is. The clip behind it appears once the picture has loaded. */}
            <Media image={homeMedia.phone} className="peer absolute inset-0 z-1" sizes="(min-width: 1000px) 60vw, 100vw" />
            <div className="absolute top-[13.108%] left-[32.7%] h-[65%] w-[35.31%] overflow-hidden opacity-0 transition-opacity duration-300 peer-data-loaded:opacity-100">
              <InlineVideo video={homeMedia.phoneScreen} />
            </div>
          </div>
          <div className="mt-fluid-sm flex flex-col gap-fluid-xs">
            <h2 className="heading-lg max-w-[20ch] text-pretty text-forest-500">Made for the screen your audience is holding.</h2>
            <p className="heading-xs max-w-[44ch] text-pretty text-forest-300">
              Vertical 9:16 clips in 1080 × 1920, ready for Instagram Reels, YouTube Shorts, TikTok and Facebook Reels.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
