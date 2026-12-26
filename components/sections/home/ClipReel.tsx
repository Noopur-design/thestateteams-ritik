"use client";

import type { CSSProperties } from "react";
import { useSite, useVideo } from "@/components/cms/SiteProvider";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Link } from "@/components/ui/Link";
import { useBehaviour } from "@/hooks/useBehaviour";
import type { ReelItem } from "@/lib/cms/types";
import type { VideoData } from "@/lib/types";

/** Clips in an arc that keeps moving. Each leads to a page, at first to its service. */
export function ClipReel() {
  const { reel } = useSite();
  const video = useVideo();
  const clips = reel.map((item) => ({ ...item, video: video(item.mediaId) }));
  // The behaviour measures the clips once, so another row needs another behaviour
  return clips.length ? <Arc key={clips.map(({ id, mediaId }) => id + mediaId).join()} clips={clips} /> : null;
}

function Arc({ clips }: { clips: (ReelItem & { video: VideoData | null })[] }) {
  const ref = useBehaviour<HTMLUListElement>(() => import("./ClipReel.behaviour"), { when: "idle" });
  return (
    <ul ref={ref} className="c-clip-reel list-none p-0" aria-label="Sample clips">
      {clips.map(({ id, href, label, video }, i) => {
        const place = i - (clips.length - 1) / 2;
        return (
          <li key={id} data-reel-item="" className="c-clip-reel_item" style={{ "--place": place, zIndex: clips.length - Math.abs(place) } as CSSProperties}>
            <Link href={href || "/portfolio"} aria-label={label} draggable={false}>
              {video && <InlineVideo video={video} />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
