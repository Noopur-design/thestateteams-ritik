"use client";

import clsx from "clsx";
import { Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { useStore } from "@/hooks/useStore";
import { isBelow } from "@/lib/breakpoints";
import { prefersReducedMotion, screenSize } from "@/lib/device";
import { observeInView, onceInView } from "@/lib/in-view";
import { smoothScroll } from "@/lib/smooth-scroll";
import type { VideoData } from "@/lib/types";

type Player = HTMLElement & Pick<HTMLVideoElement, "play" | "pause" | "muted">;

const NO_SIZE = { width: 0, height: 0 };
const hiddenButtons = Object.fromEntries(
  ["captions", "playback-rate", "pip", "seek-backward", "seek-forward", "airplay", "cast", "rendition-menu"].map((name) => [`--${name}-button`, "none"]),
);

/**
 * A video that plays silently while it is on screen. On large screens a button makes it bigger and turns the sound on.
 * On small screens it always has its controls.
 */
export function VideoStandout({ video }: { video: VideoData }) {
  const slot = useRef<HTMLDivElement>(null);
  const player = useRef<Player>(null);
  const [isReady, setReady] = useState(false);
  const [isInView, setInView] = useState(false);
  const [wantsLarge, setWantsLarge] = useState(false);
  const isSmallScreen = useStore(screenSize, NO_SIZE).width > 0 && isBelow("md");
  const isLarge = wantsLarge && !isSmallScreen;
  const hasControls = isLarge || isSmallScreen;
  if (wantsLarge && isSmallScreen) setWantsLarge(false);

  useEffect(() => {
    const element = slot.current;
    if (!element) return;
    let cancelled = false;
    // The player is a big download, so it waits until the video is nearly on screen
    const stopLoading = onceInView(element, () => void import("@mux/mux-player").then(() => !cancelled && setReady(true)));
    const stopWatching = observeInView(element, setInView, { className: "" });
    return () => {
      cancelled = true;
      stopLoading();
      stopWatching();
    };
  }, []);

  useEffect(() => {
    const element = player.current;
    if (!isReady || !element) return;
    element.muted = !(isLarge && isInView);
    if (isInView) element.play().catch(() => undefined);
    else element.pause();
  }, [isReady, isInView, isLarge]);

  const toggle = () => {
    setWantsLarge(!isLarge);
    if (isLarge || !slot.current) return;
    // Bring the video to the middle of the screen
    const offset = (slot.current.offsetHeight - window.innerHeight) / 2;
    smoothScroll.scrollTo(slot.current, { offset, ...(prefersReducedMotion() && { duration: 0 }) });
  };

  return (
    <div className={clsx("c-video-standout w-full pt-fluid-lg", isLarge && "is-expanded")}>
      <div ref={slot} className="c-video-standout_slot relative" style={{ aspectRatio: `${video.width} / ${video.height}` }}>
        <div className="c-video-standout_frame overflow-hidden rounded-lg">
          <mux-player
            ref={player}
            disable-tracking=""
            disable-cookies=""
            playback-id={video.id}
            src={video.src}
            poster={video.poster}
            accent-color="#00b72b"
            stream-type="on-demand"
            playsinline=""
            default-hidden-captions=""
            disablepictureinpicture=""
            muted=""
            loop=""
            suppressHydrationWarning
            className={clsx("block size-full", !hasControls && "pointer-events-none")}
            style={{ ...hiddenButtons, ...(!hasControls && { "--controls": "none" }), "--media-accent-color": "#00b72b" } as CSSProperties}
          />
        </div>
        <button type="button" className="c-video-standout_toggle absolute z-10 size-(--button-size-md) max-md:hidden" aria-expanded={isLarge} onClick={toggle}>
          <span className="sr-only">{isLarge ? "Collapse video" : "Expand video"}</span>
          {[Maximize2, Minimize2].map((icon, i) => (
            <span key={i} className="c-video-standout_icon" data-icon={i === 0 ? "expand" : "collapse"} aria-hidden="true">
              <IconButton icon={icon} variant="white" size="md" decorative />
            </span>
          ))}
        </button>
      </div>
    </div>
  );
}
