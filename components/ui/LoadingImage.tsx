"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";
import { Skeleton } from "./Skeleton";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "onLoad" | "onError"> & { src: string; alt: string; skeletonClassName?: string };

/** A picture that covers its box, which has to be positioned. A placeholder stands there until the picture has arrived, or has failed to. */
export function LoadingImage({ src, alt, className, skeletonClassName, ...props }: Props) {
  const image = useRef<HTMLImageElement>(null);
  const [settled, setSettled] = useState<string>();
  const settle = () => setSettled(src);

  // The picture is in the page before React is, so it may have arrived already
  useEffect(() => {
    if (image.current?.complete) setSettled(src);
  }, [src]);

  return (
    <>
      {settled !== src && <Skeleton className={clsx("absolute! inset-0", skeletonClassName)} />}
      {/* The pictures are the right size already */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={image}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={settle}
        onError={settle}
        className={clsx("absolute inset-0 size-full object-cover", className)}
        {...props}
      />
    </>
  );
}
