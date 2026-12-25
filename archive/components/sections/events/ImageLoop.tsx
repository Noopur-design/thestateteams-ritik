"use client";

import clsx from "clsx";
import { useEffect, useState } from "react";
import { Media } from "@/components/ui/Media";
import type { ImageData } from "@/lib/types";

const TIME_PER_IMAGE = 1000;

/** A small square inside a title that keeps switching between pictures */
export function ImageLoop({ images }: { images: ImageData[] }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setCurrent((index) => (index + 1) % images.length), TIME_PER_IMAGE);
    return () => window.clearInterval(timer);
  }, [images.length]);

  return (
    <span
      className="relative z-3 mx-1 inline-block aspect-square w-auto overflow-hidden rounded-md align-middle max-md:h-[1.7cap] max-md:translate-y-[-0.08em] md:h-[1.1cap] md:min-h-[154px] md:min-w-[154px] md:translate-y-[-0.1em]"
      aria-hidden="true"
    >
      {images.map((image, i) => (
        <span key={image.src} className={clsx("absolute inset-0 size-full", i === current ? "opacity-100" : "opacity-0")}>
          <Media image={image} sizes="170px" className="size-full" />
        </span>
      ))}
    </span>
  );
}
