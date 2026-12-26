"use client";

import type { CSSProperties } from "react";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Link } from "@/components/ui/Link";
import { services } from "@/content/services";
import { useBehaviour } from "@/hooks/useBehaviour";

/** Neighbours differ in color, and the podcast is in the middle when the page opens */
const order = ["gaming", "business", "interview", "podcast", "educational", "talking-head", "livestream"];
const clips = order.map((name) => services.find(({ slug }) => slug.startsWith(name))!);

/** One sample clip of every service, in an arc that keeps moving. Each leads to its service. */
export function ClipReel() {
  const ref = useBehaviour<HTMLUListElement>(() => import("./ClipReel.behaviour"), { when: "idle" });
  return (
    <ul ref={ref} className="c-clip-reel list-none p-0" aria-label="Sample clips">
      {clips.map(({ slug, title, media }, i) => {
        const place = i - (clips.length - 1) / 2;
        return (
          <li key={slug} data-reel-item="" className="c-clip-reel_item" style={{ "--place": place, zIndex: clips.length - Math.abs(place) } as CSSProperties}>
            <Link href={`/services/${slug}`} aria-label={title} draggable={false}>
              <InlineVideo video={media.sample} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
