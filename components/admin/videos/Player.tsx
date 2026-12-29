"use client";

import { useState, type CSSProperties } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFileUrl } from "@/hooks/useFileUrl";
import type { MediaItem } from "@/lib/cms/types";
import { pictureOf } from "./media";

/** The address of YouTube's player with its controls. It waits for a tap. */
export const youtubeFrame = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1`;

/** One entry of the library, whole and in its own shape, with controls. Never higher than `maxHeight`. */
export function Player({ item, maxHeight, isStarted }: { item: MediaItem; maxHeight: string; /** Plays right away, without sound */ isStarted?: boolean }) {
  const src = useFileUrl(item.src);
  const poster = useFileUrl(pictureOf(item));
  const ratio = item.width / item.height;
  const style: CSSProperties = { aspectRatio: ratio, width: `min(100%, calc(${maxHeight} * ${ratio}))` };
  const [settled, setSettled] = useState<string>();
  const settle = () => setSettled(item.src);
  const inside = "absolute inset-0 size-full border-0 object-contain";
  return (
    <span className="relative mx-auto block overflow-hidden rounded-[14px] bg-ink-500" style={style}>
      {settled !== item.src && <Skeleton isDark className="absolute! inset-0" />}
      {item.kind === "youtube" ? (
        <iframe src={youtubeFrame(item.src)} title={item.title} allow="encrypted-media; fullscreen; picture-in-picture" onLoad={settle} className={inside} />
      ) : item.kind === "image" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={item.alt ?? item.title} onLoad={settle} onError={settle} className={inside} />
      ) : (
        <video
          key={src}
          src={src}
          poster={poster}
          controls
          playsInline
          loop
          autoPlay={isStarted}
          muted={isStarted}
          preload="metadata"
          onLoadedMetadata={settle}
          onError={settle}
          className={inside}
        />
      )}
    </span>
  );
}
