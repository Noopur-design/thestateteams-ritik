"use client";

import clsx from "clsx";
import { ImageIcon, VideoOff } from "lucide-react";
import { Poster } from "@/components/ui/Poster";
import type { MediaItem } from "@/lib/cms/types";
import { length, pictureOf } from "./media";

/** The thumbnail of a video in the shape of the cards on the site, 9:16. Without a video, an empty frame. */
export const CardThumb = ({ item, className }: { item: MediaItem | undefined; className?: string }) => (
  <span
    className={clsx(
      "relative flex aspect-9/16 shrink-0 items-center justify-center overflow-hidden rounded-[10px]",
      item ? "bg-ink-500" : "bg-neutral-300 ring-1 ring-ink-500/15 ring-inset",
      className,
    )}
  >
    {item ? (
      <Poster key={pictureOf(item)} src={pictureOf(item)} className="absolute inset-0 size-full object-cover" />
    ) : (
      <VideoOff className="size-5 text-ink-300" strokeWidth={1.75} aria-hidden="true" />
    )}
  </span>
);

/** The thumbnail in its own shape, whole, in the middle of a square */
export const OwnThumb = ({ item, className }: { item: MediaItem; className?: string }) => {
  const isWide = item.width > item.height;
  return (
    <span className={clsx("relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-[14px] bg-neutral-300 p-2", className)}>
      <span
        className={clsx("relative block overflow-hidden rounded-[8px] bg-ink-500", isWide ? "w-full" : "h-full")}
        style={{ aspectRatio: `${item.width} / ${item.height}` }}
      >
        <Poster key={pictureOf(item)} src={pictureOf(item)} className="absolute inset-0 size-full object-cover" />
      </span>
      {item.kind === "image" ? (
        <span className="absolute right-3.5 bottom-3.5 flex size-7 items-center justify-center rounded-full bg-ink-500/85 text-white">
          <ImageIcon className="size-3.5" aria-hidden="true" />
        </span>
      ) : (
        (item.duration || item.kind === "youtube") && (
          <span className="absolute right-3.5 bottom-3.5 rounded-full bg-ink-500/85 px-2 py-1 text-[0.75rem] leading-none font-semibold text-white tabular-nums">
            {length(item.duration) || "YouTube"}
          </span>
        )
      )}
    </span>
  );
};
