"use client";

import clsx from "clsx";
import { useEffect, useRef } from "react";
import { useFileUrl } from "@/hooks/useFileUrl";
import { InlineVideoController } from "@/lib/inline-video";
import type { VideoData } from "@/lib/types";
import { YouTubeLoop } from "./YouTubeLoop";

type InlineVideoProps = {
  video: VideoData;
  /** manual: something else starts it, such as the modal it sits in */
  playMode?: "auto" | "manual";
  objectFit?: "cover" | "contain";
  /** natural: the video keeps its own shape instead of filling its box */
  layout?: "fill" | "natural";
  className?: string;
};

/** A silent looping video, with a still picture until it is ready: a file, a YouTube video, or one from Mux */
export function InlineVideo(props: InlineVideoProps) {
  const { video, ...rest } = props;
  const src = useFileUrl(video.src);
  const poster = useFileUrl(video.poster);
  if (video.youtube) return <YouTubeLoop {...props} />;
  // The player reads its video once, so another video needs another player
  return <Player key={src ?? video.id ?? ""} {...rest} video={{ ...video, src, poster } as VideoData} />;
}

function Player({ video, playMode = "auto", objectFit = "cover", layout = "fill", className }: InlineVideoProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const controller = new InlineVideoController(ref.current);
    controller.mount();
    return () => controller.unmount();
  }, []);

  const videoClass = clsx(
    "relative block opacity-0 transition-opacity duration-0 group-[.is-video-ready]:opacity-100",
    layout === "fill" ? "size-full" : "h-auto w-full",
  );
  return (
    <div
      ref={ref}
      data-inline-video=""
      data-play-mode={playMode}
      data-object-fit={objectFit}
      className={clsx("c-inline-video group relative block", layout === "fill" ? "size-full" : "w-full", className)}
      style={layout === "natural" ? { aspectRatio: `${video.width} / ${video.height}` } : undefined}
    >
      {video.src ? (
        <video
          src={video.src}
          muted
          loop
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          className={clsx(videoClass, objectFit === "cover" ? "object-cover" : "object-contain")}
        />
      ) : (
        video.id && (
          <mux-video
            playback-id={video.id}
            muted={true}
            loop={true}
            playsinline=""
            disablepictureinpicture=""
            disableremoteplayback=""
            default-hidden-captions=""
            disable-cookies=""
            disable-tracking=""
            preload="none"
            suppressHydrationWarning
            className={clsx(videoClass, objectFit === "cover" ? "[--media-object-fit:cover]" : "[--media-object-fit:contain]")}
          />
        )
      )}
      {video.poster && (
        // Already the right size, and replaced by the video a moment later
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={video.poster}
          width={video.width}
          height={video.height}
          alt={video.alt ?? ""}
          aria-hidden={video.alt ? undefined : true}
          loading={playMode === "manual" ? "eager" : "lazy"}
          decoding="async"
          className={clsx(
            "pointer-events-none absolute inset-0 z-0 size-full opacity-100 transition-opacity duration-300 group-[.is-video-ready]:opacity-0",
            objectFit === "cover" ? "object-cover" : "object-contain",
          )}
        />
      )}
    </div>
  );
}
