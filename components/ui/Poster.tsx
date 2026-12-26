"use client";

import { useFileUrl } from "@/hooks/useFileUrl";

/** The thumbnail of a video. It can be a file of the site, one kept in this browser, or a picture from YouTube. */
export function Poster({ src, alt = "", className }: { src: string | undefined; alt?: string; className?: string }) {
  const url = useFileUrl(src);
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt={alt} loading="lazy" decoding="async" className={className} /> : null;
}
