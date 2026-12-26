"use client";

import type { CSSProperties } from "react";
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
  const className = "mx-auto block rounded-[14px] border-0 bg-ink-500 object-contain";
  if (item.kind === "youtube")
    return (
      <iframe src={youtubeFrame(item.src)} title={item.title} allow="encrypted-media; fullscreen; picture-in-picture" className={className} style={style} />
    );
  if (item.kind === "image") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={item.alt ?? item.title} className={className} style={style} />;
  }
  return (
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
      className={className}
      style={style}
    />
  );
}
