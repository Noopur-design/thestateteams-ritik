"use client";

import clsx from "clsx";
import { useEffect, useRef } from "react";
import { useFileUrl } from "@/hooks/useFileUrl";
import { InlineVideoController } from "@/lib/inline-video";
import type { VideoData } from "@/lib/types";
import { YouTubeLoop } from "./YouTubeLoop";

type InlineVideoProps = { video: VideoData; className?: string };

/** A silent looping video that fills its box, with a still picture until it is ready: a file, or a YouTube video */
export function InlineVideo({ video, className }: InlineVideoProps) {
  const src = useFileUrl(video.src);
  const poster = useFileUrl(video.poster);
  if (video.youtube) return <YouTubeLoop video={video} className={className} />;
  // The player reads its video once, so another video needs another player
  return <Player key={src ?? ""} video={{ ...video, src, poster } as VideoData} className={className} />;
}

function Player({ video, className }: InlineVideoProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const controller = new InlineVideoController(ref.current);
    controller.mount();
    return () => controller.unmount();
  }, []);

  return (
    <div ref={ref} className={clsx("c-inline-video group relative block size-full", className)}>
      {video.src && (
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
          className="relative block size-full object-cover opacity-0 transition-opacity duration-0 group-[.is-video-ready]:opacity-100"
        />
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
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute inset-0 z-0 size-full object-cover opacity-100 transition-opacity duration-300 group-[.is-video-ready]:opacity-0"
        />
      )}
    </div>
  );
}
