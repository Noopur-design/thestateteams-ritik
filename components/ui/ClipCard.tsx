import clsx from "clsx";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/icons/LogoMark";
import type { VideoData } from "@/lib/types";
import { InlineVideo } from "./InlineVideo";

type Props = {
  /** Without a video, the card shows our mark */
  video: VideoData | null;
  /** Sets the width. The height follows from the shape of the clip. */
  className?: string;
  /** Lies on top of the clip, e.g. a label */
  children?: ReactNode;
};

/** One clip in its own shape, 9:16. The card is never wider than the clip, so nothing is cropped and nothing has to fill it up. */
export const ClipCard = ({ video, className, children }: Props) => (
  <div className={clsx("relative aspect-9/16 overflow-hidden rounded-[20px] md:rounded-[28px]", video ? "bg-neutral-500" : "bg-ink-500", className)}>
    {video ? (
      // A pixel larger than the card, because browsers round the size of a video and would leave a line at the edge
      <div className="absolute -inset-px">
        <InlineVideo
          video={video}
          className="motion-safe:transition-transform motion-safe:duration-(--transition-duration-slow) motion-safe:ease-out md:[@media(hover:hover)]:group-hover/card:scale-103"
        />
      </div>
    ) : (
      <LogoMark className="absolute top-1/2 left-1/2 w-1/2 -translate-1/2 text-accent" />
    )}
    {children}
  </div>
);
