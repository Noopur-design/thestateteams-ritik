"use client";

import { Play } from "lucide-react";
import type { CSSProperties } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { Media } from "@/components/ui/Media";
import { useBehaviour } from "@/hooks/useBehaviour";
import type { ImageData } from "@/lib/types";

export type StandoutSlide = { title: string } & ({ video: { id: string; poster: string } } | { image: ImageData });

const hiddenButtons = Object.fromEntries(
  ["captions", "playback-rate", "pip", "seek-backward", "seek-forward", "airplay", "cast", "rendition-menu"].map((name) => [`--${name}-button`, "none"]),
);
const playerStyle = { ...hiddenButtons, "--media-object-fit": "cover", "--media-accent-color": "#00b72b" } as CSSProperties;

/**
 * Three tall videos next to each other, moving on by themselves like stories.
 * The behaviour decides which slide is in which place (`data-slot`), so React never renders this again.
 */
export function CarouselStandout({ slides }: { slides: StandoutSlide[] }) {
  const ref = useBehaviour(() => import("./CarouselStandout.behaviour"));
  return (
    <div ref={ref} className="relative z-2 cursor-grab max-md:bg-forest-500 max-md:pb-fluid-3xl md:pb-fluid-5xl">
      <div className="@container md:container">
        <div
          className="relative flex touch-pan-y items-center justify-center overflow-hidden select-none in-data-dragging:cursor-grabbing max-md:gap-gutter md:justify-between md:px-[7cqi]"
          data-track=""
          aria-roledescription="carousel"
          aria-label="Media carousel"
        >
          {slides.map((slide, i) => (
            <div
              key={slide.title}
              className="relative shrink-0 cursor-grab overflow-hidden rounded-lg bg-neutral-500 in-data-dragging:cursor-grabbing in-data-dragging:**:cursor-grabbing data-[slot=current]:order-2 data-[slot=current]:aspect-447/782 data-[slot=current]:w-[70cqi] data-[slot=next]:order-3 data-[slot=next]:aspect-447/782 data-[slot=next]:w-[55cqi] data-[slot=next]:cursor-pointer data-[slot=prev]:order-1 data-[slot=prev]:aspect-447/782 data-[slot=prev]:w-[55cqi] data-[slot=prev]:cursor-pointer md:data-[slot=current]:w-[25cqi] md:data-[slot=next]:aspect-9/13 md:data-[slot=next]:w-[22cqi] md:data-[slot=prev]:aspect-9/13 md:data-[slot=prev]:w-[22cqi]"
              data-slide={slide.title}
              data-slot={{ 0: "current", 1: "next", [slides.length - 1]: "prev" }[i]}
              hidden={i > 1 && i < slides.length - 1}
            >
              {"video" in slide ? (
                <Video {...slide.video} preload={i === 0 ? "auto" : "metadata"} />
              ) : (
                <Media image={slide.image} className="absolute! inset-0 size-full" sizes="(max-width: 768px) 70vw, 25vw" />
              )}
              <StoryBars count={slides.length} />
            </div>
          ))}
        </div>
      </div>
      <p className="text-sm mt-fluid-md min-h-[1.5em] px-container-sm text-center text-white" data-caption="" aria-live="polite" />
      {/* Covers everything while it moves, so that a touch catches the slides instead of scrolling the page */}
      <div className="absolute inset-0 z-50 hidden cursor-grab touch-none in-data-dragging:cursor-grabbing in-[.is-flipping]:block" aria-hidden="true" />
    </div>
  );
}

const Video = ({ id, poster, preload }: { id: string; poster: string; preload: string }) => (
  <>
    <mux-player
      disable-tracking=""
      disable-cookies=""
      playback-id={id}
      poster={poster}
      stream-type="on-demand"
      playsinline=""
      default-hidden-captions=""
      disablepictureinpicture=""
      muted=""
      loop=""
      preload={preload}
      suppressHydrationWarning
      className="pointer-events-none absolute inset-0 size-full not-data-interactive:[--controls:none] data-interactive:pointer-events-auto"
      style={playerStyle}
    />
    <IconButton
      icon={Play}
      label="Play with sound"
      variant="white"
      size="lg"
      tabIndex={-1}
      aria-hidden="true"
      data-play=""
      className="pointer-events-none !absolute top-1/2 left-1/2 z-10 !size-[78px] -translate-x-1/2 -translate-y-1/2 scale-0 !p-[30px] transition-transform duration-300 ease-out will-change-transform in-data-dragging:!pointer-events-none in-data-dragging:!scale-0 in-[.is-flipping]:!pointer-events-none in-[.is-flipping]:!scale-0 data-active:pointer-events-auto data-active:scale-100 [&_svg]:!size-full"
    />
  </>
);

/** One bar per slide, like at the top of a story */
const StoryBars = ({ count }: { count: number }) => (
  <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex gap-4 px-5 pt-5 opacity-0 transition-opacity duration-300 in-data-story-visible:opacity-100">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="relative h-0.5 min-w-0 flex-1 overflow-hidden rounded-[5px] bg-black/40">
        <div className="absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-white" data-story-bar="" />
      </div>
    ))}
  </div>
);
