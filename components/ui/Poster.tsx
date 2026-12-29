"use client";

import { useFileUrl } from "@/hooks/useFileUrl";
import { LoadingImage } from "./LoadingImage";
import { Skeleton } from "./Skeleton";

/** The thumbnail of a video. It can be a file of the site, one kept in this browser, or a picture from YouTube. Fills its box, which has to be positioned. */
export function Poster({ src, alt = "" }: { src: string | undefined; alt?: string }) {
  const url = useFileUrl(src);
  if (!src) return null;
  return url ? <LoadingImage src={url} alt={alt} /> : <Skeleton className="absolute! inset-0" />;
}
