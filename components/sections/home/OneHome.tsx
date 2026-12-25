import { Button } from "@/components/ui/Button";
import { InlineAnimation, Pop, PopTitle, Words } from "@/components/ui/PopTitle";
import { VideoStandout } from "./VideoStandout";

const video = { id: "eIdFGkB4dpVqE5Gd9RvYZlwCQZGd82h02", poster: "/images/video-eIdFGkB4dpVqE5Gd-326025.jpg", width: 1920, height: 1080 };

/** The dark section that sums up why one tool is better than five, with a video */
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
            <br className="md:hidden" />
            <Words>home</Words>{" "}
            <Pop>
              <InlineAnimation name="bars" />
            </Pop>{" "}
            <Words>for</Words> <br />
            <Words>all things</Words> <br className="md:hidden" />
            <Pop>
              <InlineAnimation name="like-comment" />
            </Pop>{" "}
            <Words>social</Words>
          </h2>
        </PopTitle>
        <div className="flex flex-col gap-fluid-md">
          <div className="flex flex-col items-center gap-fluid-md text-center text-balance">
            <p className="heading-xs max-w-[44ch]">
              Stop paying for five tools that don’t talk to each other. Editing, design, review, media, and brand live in one place, with an AI editor that already
              knows your brand.
            </p>
            <Button href="/get-in-touch" variant="slate" target="_blank" rel="noopener">
              Request a demo
            </Button>
          </div>
          <VideoStandout video={video} />
        </div>
      </section>
    </div>
  </div>
);
