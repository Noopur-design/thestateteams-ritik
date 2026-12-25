import { Button } from "@/components/ui/Button";
import { InlineAnimation, Pop, PopTitle, Words } from "@/components/ui/PopTitle";
import { getStarted } from "@/content/links";
import { homeMedia } from "@/content/media";
import { VideoStandout } from "./VideoStandout";

/** The dark section with our tagline, and a video of one recording that becomes many clips */
export const OneHome = () => (
  <div className="my-fluid-4xl" data-island-hide="">
    <div
      className="reveal-section white relative bg-forest-500 selection:bg-neutral-300! selection:text-forest-500!"
      data-header-theme="primary"
      data-rive-plays-reduced=""
      data-scroll=""
      data-scroll-css-progress=""
      data-scroll-offset="0,40%"
      data-scroll-position="start,start"
    >
      <section className="container-sm relative flex flex-col gap-fluid-2xl pt-fluid-5xl pb-fluid-4xl md:pt-fluid-6xl white:text-white">
        <PopTitle>
          <h2 className="heading-3xl text-center">
            <Words>One</Words>{" "}
            <Pop className="items-center">
              <InlineAnimation name="timer" />
            </Pop>{" "}
            <Words>video.</Words> <br />
            <Words>Multiple</Words> <br className="md:hidden" />
            <Pop>
              <InlineAnimation name="bars" />
            </Pop>{" "}
            <Words>moments.</Words> <br />
            <Words>More</Words>{" "}
            <Pop>
              <InlineAnimation name="like-comment" />
            </Pop>{" "}
            <Words>content.</Words>
          </h2>
        </PopTitle>
        <div className="flex flex-col gap-fluid-md">
          <div className="flex flex-col items-center gap-fluid-md text-center text-balance">
            <p className="heading-xs max-w-[44ch]">Find better moments, produce more content and scale without managing multiple editors.</p>
            <Button href={getStarted.href} variant="slate">
              {getStarted.label}
            </Button>
          </div>
          <VideoStandout video={homeMedia.oneVideo} />
        </div>
      </section>
    </div>
  </div>
);
