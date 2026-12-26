"use client";

import clsx from "clsx";
import { useBehaviour } from "@/hooks/useBehaviour";
import { Media } from "@/components/ui/Media";
import type { ImageData } from "@/lib/types";

// How far down each layer's slanted top edge starts and ends, at its left and right side, as the page scrolls
const layers = [
  "z-1 bg-navy [--mask-left-start:20%] [--mask-right-end:0%] [--mask-right-start:0%] max-md:[--mask-left-end:12%] md:[--mask-left-end:45%]",
  "z-2 bg-purple [--mask-left-start:24%] [--mask-right-start:2%] max-md:[--mask-left-end:30%] max-md:[--mask-right-end:10%] md:[--mask-left-end:82%] md:[--mask-right-end:12%]",
  "z-3 bg-orange [--mask-left-start:15%] [--mask-right-start:0%] max-md:[--mask-left-end:45%] max-md:[--mask-right-end:18%] md:[--mask-left-end:100%] md:[--mask-right-end:22%]",
];

/** The three coloured layers behind the footer. Computers draw them with WebGL, phones with CSS masks. */
export function FooterTextures({ images }: { images: ImageData[] }) {
  const ref = useBehaviour(() => import("./FooterTextures.behaviour"));
  return (
    <div
      ref={ref}
      className="c-footer-textures pointer-events-none absolute inset-x-0 bottom-0 block max-md:-top-40 md:-top-75"
      data-scroll="true"
      data-scroll-css-progress="true"
      data-scroll-offset="0,100%"
      data-scroll-position="start,end"
    >
      <canvas className="absolute inset-0 z-4 size-full" aria-hidden="true" data-footer-textures-canvas="" />
      {images.map((image, i) => (
        <div key={image.src} className={clsx("footer-mask absolute inset-0", layers[i])}>
          <Media image={image} className="pointer-events-none fixed top-0 left-0 h-lvh w-full" />
        </div>
      ))}
    </div>
  );
}
