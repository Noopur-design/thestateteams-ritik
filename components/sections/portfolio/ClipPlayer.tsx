"use client";

import type { CSSProperties } from "react";
import { youtubePlayer } from "@/components/ui/YouTubeLoop";
import { useFileUrl } from "@/hooks/useFileUrl";
import type { VideoData } from "@/lib/types";

/** One clip with sound and controls, as large as the screen allows. For inside a <Modal className="is-clip">. */
export function ClipPlayer({ video }: { video: VideoData }) {
  const src = useFileUrl(video.src);
  const poster = useFileUrl(video.poster);
  const shape = { "--clip-ratio": video.width / video.height, aspectRatio: `${video.width} / ${video.height}` } as CSSProperties;
  if (video.youtube) {
    return (
      <iframe
        src={youtubePlayer(video.youtube, { isSilent: false })}
        title={video.alt ?? "Video"}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        className="c-clip-player block border-0 bg-ink-500"
        style={shape}
      />
    );
  }
  return <video src={src} poster={poster} controls autoPlay loop playsInline className="c-clip-player block bg-ink-500" style={shape} />;
}
