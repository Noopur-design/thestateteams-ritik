import clsx from "clsx";
import type { ReactNode } from "react";
import type { VideoData } from "@/lib/types";
import { InlineVideo } from "./InlineVideo";

type Props = {
  video: VideoData;
  /** Sets the width. The height follows from the shape of the clip. */
  className?: string;
  /** Lies on top of the clip, e.g. a label */
  children?: ReactNode;
};

/** One clip in its own shape, 9:16. The card is never wider than the clip, so nothing is cropped and nothing has to fill it up. */
export const ClipCard = ({ video, className, children }: Props) => (
  <div className={clsx("relative aspect-9/16 overflow-hidden rounded-[20px] bg-ink-500 md:rounded-[28px]", className)}>
    <InlineVideo
      video={video}
      className="motion-safe:transition-transform motion-safe:duration-(--transition-duration-slow) motion-safe:ease-out md:[@media(hover:hover)]:group-hover/card:scale-103"
    />
    {children}
  </div>
);
