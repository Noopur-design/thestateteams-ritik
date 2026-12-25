"use client";

import clsx from "clsx";
import Image from "next/image";
import { useCallback, useState, type CSSProperties } from "react";
import type { ImageData } from "@/lib/types";

type MediaProps = {
  image: ImageData;
  /** cover: fills its box, cropping if needed. natural: full width at its own height. */
  fit?: "cover" | "natural";
  /** Replaces the image's own description */
  alt?: string;
  /** How wide the image is shown, so the right size is downloaded */
  sizes?: string;
  loading?: "lazy" | "eager";
  /** Which part stays visible when cropped, e.g. "50% 20%" */
  position?: string;
  className?: string;
  imageClassName?: string;
  style?: CSSProperties;
};

/** An image with a blurred preview that fades to the real thing once it has loaded */
export function Media({ image, fit = "cover", alt, sizes = "100vw", loading = "lazy", position, className, imageClassName, style }: MediaProps) {
  const [isLoaded, setLoaded] = useState(false);
  // The browser may have finished loading the image before React was ready to listen
  const check = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth) setLoaded(true);
  }, []);

  return (
    <div
      className={clsx("c-dato-image", className)}
      data-loaded={isLoaded || undefined}
      style={{
        ...(image.blur && {
          backgroundImage: `url("${image.blur}")`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundPosition: position ?? "50% 50%",
        }),
        ...style,
      }}
    >
      <Image
        ref={check}
        src={image.src}
        alt={alt ?? image.alt}
        width={image.width}
        height={image.height}
        sizes={sizes}
        loading={loading}
        unoptimized={image.animated}
        onLoad={() => setLoaded(true)}
        className={clsx(
          fit === "cover" ? "size-full object-cover" : "h-auto w-full",
          "transition-opacity duration-300 ease",
          !isLoaded && "opacity-0",
          imageClassName,
        )}
        style={{ color: "transparent", ...(fit === "natural" && { aspectRatio: `${image.width} / ${image.height}` }), objectPosition: position }}
      />
    </div>
  );
}
