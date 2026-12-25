import type { ReactNode } from "react";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Media } from "@/components/ui/Media";
import { getImage } from "@/lib/images";
import { HeroScene } from "./HeroScene";

/** The slide in front is wider than the ones at the sides */
const FRONT = "(min-width: 1000px) 25vw, 70vw";
const SIDE = "(min-width: 1000px) 22vw, 55vw";

/** Videos only show on the slide in front. The still picture under them is there until they play. */
const FrontVideo = ({ className, children }: { className: string; children: ReactNode }) => (
  <div className={`invisible absolute group-data-[slot=current]/slide:visible ${className}`}>{children}</div>
);

const video = (id: string) => ({ id, width: 9, height: 16 });

/** Editing a picture in the brand's own style */
export const BrandScene = () => (
  <HeroScene scene={1}>
    <Media
      image={getImage("1787777778-06777d78ae65b940810101c9bd370e1ab14fa4f5-a96a16.webp")}
      sizes={FRONT}
      loading="eager"
      className="size-full"
    />
  </HeroScene>
);

/** Asking Rio for an edit. The video blurs while it is working. */
export const PromptScene = () => (
  <HeroScene scene={3} follows="blur">
    <Media image={getImage("video-zeA3b3ylvYnbRYdA-7915ca.jpg")} sizes={SIDE} loading="eager" className="size-full" />
    <FrontVideo className="top-1/2 left-1/2 size-[102%] origin-center -translate-x-1/2 -translate-y-1/2 transition-[filter,scale,translate] duration-600 group-data-blurred/scene:scale-[1.3] group-data-blurred/scene:blur-[35px]">
      <InlineVideo video={video("zeA3b3ylvYnbRYdAp3Cc702l9SPtEYRKY")} playMode="manual" />
    </FrontVideo>
  </HeroScene>
);

const captions = [
  { id: "s7NUYFH00Gt5xh2bccayE4LaoKmDn01YQP", className: "group-data-[active-captions=0]/scene:opacity-100" },
  { id: "jozwpFtd01mpK101XYC2M4njNutsNNvuFM", className: "group-data-[active-captions=1]/scene:opacity-100" },
  { id: "700xA300howsbR6GYpNapGiNio5TwHhFm3", className: "group-data-[active-captions=2]/scene:opacity-100" },
  { id: "e6eBPJRTQDacgP01onDZtBmMOQcNAS021c", className: "group-data-[active-captions=3]/scene:opacity-100" },
];

/** Choosing between four versions of the captions, which are four videos that play at the same time */
export const CaptionsScene = () => (
  <HeroScene scene={2} follows="captions">
    <Media image={getImage("video-s7NUYFH00Gt5xh2b-81eca0.jpg")} sizes={FRONT} className="size-full" />
    <FrontVideo className="inset-0">
      {captions.map(({ id, className }) => (
        <div key={id} className={`absolute inset-0 opacity-0 ${className}`}>
          <InlineVideo video={video(id)} playMode="manual" />
        </div>
      ))}
    </FrontVideo>
  </HeroScene>
);

/** Turning a video into ads */
export const AdsScene = () => (
  <HeroScene scene={4}>
    <Media image={getImage("video-DHzMvDKg7l015yAQ-86ffc7.jpg")} sizes={SIDE} loading="eager" className="size-full" />
    <FrontVideo className="top-1/2 left-1/2 size-[102%] -translate-x-1/2 -translate-y-1/2">
      <InlineVideo video={video("DHzMvDKg7l015yAQZ9AwZ4Dhs5uVQ45ti")} playMode="manual" />
    </FrontVideo>
  </HeroScene>
);
