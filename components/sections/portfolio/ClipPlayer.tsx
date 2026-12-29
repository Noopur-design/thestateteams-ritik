"use client";

import { useState, type CSSProperties } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { youtubePlayer } from "@/components/ui/YouTubeLoop";
import { useFileUrl } from "@/hooks/useFileUrl";
import type { VideoData } from "@/lib/types";

/** One clip with sound and controls, as large as the screen allows. For inside a <Modal className="is-clip">. */
export function ClipPlayer({ video }: { video: VideoData }) {
  const src = useFileUrl(video.src);
  const poster = useFileUrl(video.poster);
  const [isReady, setReady] = useState(false);
  const ready = () => setReady(true);
  const inside = "absolute inset-0 size-full border-0";
  return (
    <div
      className="c-clip-player relative"
      style={{ "--clip-ratio": video.width / video.height, aspectRatio: `${video.width} / ${video.height}` } as CSSProperties}
    >
      {!isReady && <Skeleton isDark className="absolute! inset-0" />}
      {video.youtube ? (
        <iframe
          src={youtubePlayer(video.youtube, { isSilent: false })}
          title={video.alt ?? "Video"}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          onLoad={ready}
          className={inside}
        />
      ) : (
        <video src={src} poster={poster} controls autoPlay loop playsInline onLoadedData={ready} onError={ready} className={inside} />
      )}
    </div>
  );
}
