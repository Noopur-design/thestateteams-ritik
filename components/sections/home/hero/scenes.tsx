import type { ReactNode } from "react";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Media } from "@/components/ui/Media";
import { heroMedia } from "@/content/media";
import type { VideoData } from "@/lib/types";
import { HeroScene } from "./HeroScene";

/** The slide in front is wider than the ones at the sides */
const FRONT = "(min-width: 1000px) 25vw, 70vw";
const SIDE = "(min-width: 1000px) 22vw, 55vw";

/** Videos only show on the slide in front. The still picture under them is there until they play. */
const FrontVideo = ({ className, children }: { className: string; children: ReactNode }) => (
  <div className={`invisible absolute group-data-[slot=current]/slide:visible ${className}`}>{children}</div>
);

/** The first frame of a clip, for the slides that do not play it */
const still = ({ poster = "", width, height }: VideoData) => ({ src: poster, alt: "", width, height });

/** Titles in the client's own fonts and colors */
export const StyleScene = () => (
  <HeroScene scene={1}>
    <Media image={heroMedia.style} sizes={FRONT} loading="eager" className="size-full" />
  </HeroScene>
);

/** Finding the best moment in a long video. The video blurs while that happens. */
export const PromptScene = () => (
  <HeroScene scene={3} follows="blur">
    <Media image={still(heroMedia.prompt)} sizes={SIDE} loading="eager" className="size-full" />
    <FrontVideo className="top-1/2 left-1/2 size-[102%] origin-center -translate-x-1/2 -translate-y-1/2 transition-[filter,scale,translate] duration-600 group-data-blurred/scene:scale-[1.3] group-data-blurred/scene:blur-[35px]">
      <InlineVideo video={heroMedia.prompt} playMode="manual" />
    </FrontVideo>
  </HeroScene>
);

const visibleCaptions = [
  "group-data-[active-captions=0]/scene:opacity-100",
  "group-data-[active-captions=1]/scene:opacity-100",
  "group-data-[active-captions=2]/scene:opacity-100",
  "group-data-[active-captions=3]/scene:opacity-100",
];

/** Choosing between four versions of the captions, which are four videos that play at the same time */
export const CaptionsScene = () => (
  <HeroScene scene={2} follows="captions">
    <Media image={still(heroMedia.captions[0])} sizes={FRONT} className="size-full" />
    <FrontVideo className="inset-0">
      {heroMedia.captions.map((video, i) => (
        <div key={i} className={`absolute inset-0 opacity-0 ${visibleCaptions[i]}`}>
          <InlineVideo video={video} playMode="manual" />
        </div>
      ))}
    </FrontVideo>
  </HeroScene>
);

/** Picking the highlights of a gaming session */
export const GamingScene = () => (
  <HeroScene scene={4}>
    <Media image={still(heroMedia.gaming)} sizes={SIDE} loading="eager" className="size-full" />
    <FrontVideo className="top-1/2 left-1/2 size-[102%] -translate-x-1/2 -translate-y-1/2">
      <InlineVideo video={heroMedia.gaming} playMode="manual" />
    </FrontVideo>
  </HeroScene>
);
