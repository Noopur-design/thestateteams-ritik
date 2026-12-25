"use client";

import clsx from "clsx";
import { Play } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { observeInView } from "@/lib/in-view";
import type { VideoData } from "@/lib/types";
import { IconButton } from "./IconButton";

type Player = HTMLElement & Pick<HTMLVideoElement, "play" | "pause" | "muted" | "currentTime">;

const hiddenButtons = Object.fromEntries(
  ["captions", "playback-rate", "pip", "seek-backward", "seek-forward", "airplay", "cast", "rendition-menu"].map((name) => [`--${name}-button`, "none"]),
);
const accent = { "--media-accent-color": "#00b72b" };
const noControls = { ...accent, "--controls": "none", "--center-play-button": "none", "--play-button": "none", ...hiddenButtons };
const controls = { ...accent, "--center-play-button": "none", "--bottom-play-button": "inline-flex", "--play-button": "inline-flex", ...hiddenButtons };

/** Plays silently while on screen. A click starts it again from the beginning with sound and controls. */
export function VideoPlayer({ video, autoplay = true, className }: { video: VideoData; autoplay?: boolean; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const player = useRef<Player>(null);
  const [hasSound, setHasSound] = useState(false);
  const [isInView, setInView] = useState(false);
  const [isReady, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void import("@mux/mux-player").then(() => !cancelled && setReady(true));
    const stop = root.current && observeInView(root.current, setInView, { className: "is-playing" });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  useEffect(() => {
    const element = player.current;
    if (!isReady || !element) return;
    if (isInView && (hasSound || autoplay)) {
      element.muted = !hasSound;
      element.play().catch(() => undefined);
    } else element.pause();
  }, [isReady, isInView, hasSound, autoplay]);

  const startWithSound = () => {
    if (hasSound || !player.current) return;
    player.current.currentTime = 0;
    setHasSound(true);
  };

  return (
    <div
      ref={root}
      onClick={startWithSound}
      style={{ "--video-aspect-ratio": `${video.width}/${video.height}` } as CSSProperties}
      className={clsx("c-video-player group relative block aspect-(--video-aspect-ratio) w-full", !hasSound && "cursor-pointer", className)}
    >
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
        className={clsx("block size-full", !hasSound && "pointer-events-none")}
        style={(hasSound ? controls : noControls) as CSSProperties}
      />
      <IconButton
        icon={Play}
        label="Play with sound"
        variant="white"
        size="lg"
        data-active={hasSound ? undefined : ""}
        tabIndex={hasSound ? -1 : 0}
        aria-hidden={hasSound}
        className="pointer-events-none !absolute top-1/2 left-1/2 z-10 !size-[78px] -translate-x-1/2 -translate-y-1/2 scale-0 !p-[30px] shadow-[0_2px_10px_rgba(0,0,0,0.22)] transition-transform duration-300 ease-out will-change-transform data-[active]:scale-100 md:[@media(hover:hover)]:group-hover:before:scale-107 md:[@media(hover:hover)]:group-hover:after:scale-107 md:[@media(hover:hover)]:group-hover:after:opacity-100 [&_svg]:!size-full"
      />
    </div>
  );
}
