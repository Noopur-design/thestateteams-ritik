"use client";

import { Media } from "@/components/ui/Media";
import { useBehaviour } from "@/hooks/useBehaviour";
import type { ImageData } from "@/lib/types";

type CoverflowProps = {
  images: ImageData[];
  background: string;
  /** Which way it turns by itself */
  direction?: 1 | -1;
};

/** Pictures on a slowly turning wheel. It can be dragged, clicked and moved with the arrow keys. */
export function Coverflow({ images, background, direction = 1 }: CoverflowProps) {
  const ref = useBehaviour(() => import("./Coverflow.behaviour"));
  return (
    <div
      ref={ref}
      className="c-coverflow aspect-[634/806] w-full rounded-lg"
      data-direction={direction}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Media coverflow"
      style={{ backgroundColor: background }}
    >
      <div className="c-coverflow_stage">
        {images.map((image) => (
          <div key={image.src} className="c-coverflow_item" data-item="">
            <Media image={image} sizes="(min-width: 1000px) 22vw, 45vw" className="c-coverflow_media" />
          </div>
        ))}
      </div>
    </div>
  );
}
