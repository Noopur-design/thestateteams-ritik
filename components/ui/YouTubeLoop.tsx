"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { useFileUrl } from "@/hooks/useFileUrl";
import { prefersReducedMotion } from "@/lib/device";
import { observeInView } from "@/lib/in-view";
import { motionPaused } from "@/lib/motion";
import type { VideoData } from "@/lib/types";

/** The address of YouTube's player. Without sound and controls it runs in a loop, like our own clips. */
export const youtubePlayer = (id: string, { isSilent }: { isSilent: boolean }) =>
  `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?${new URLSearchParams({
    autoplay: "1",
    loop: "1",
    playlist: id,
    playsinline: "1",
    rel: "0",
    ...(isSilent && { mute: "1", controls: "0", disablekb: "1", fs: "0", iv_load_policy: "3" }),
  })}`;

/** A YouTube video as a silent loop. The player loads only while it is on screen; before and after, the thumbnail stands in for it. */
export function YouTubeLoop({ video, className }: { video: VideoData; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [isPlaying, setPlaying] = useState(false);
  const [isReady, setReady] = useState(false);
  const poster = useFileUrl(video.poster);

  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    let isInView = false;
    const update = () => {
      const isOn = isInView && !motionPaused.get();
      setPlaying(isOn);
      if (!isOn) setReady(false);
    };
    const stopListening = motionPaused.listen(update);
    const stopObserving = observeInView(
      ref.current,
      (value) => {
        isInView = value;
        update();
      },
      { className: "", rootMargin: "-10% 0px" },
    );
    return () => {
      stopListening();
      stopObserving();
    };
  }, []);

  // The player starts with a black picture and its own signs. They are gone after a moment.
  useEffect(() => {
    const box = ref.current;
    if (!isReady || !box) return;
    const timer = window.setTimeout(() => box.classList.add("is-video-ready"), 900);
    return () => {
      window.clearTimeout(timer);
      box.classList.remove("is-video-ready");
    };
  }, [isReady]);

  return (
    <div ref={ref} className={clsx("c-inline-video group @container-[size] relative size-full overflow-hidden", className)}>
      {isPlaying && (
        // As large as it takes to fill the box, whatever the shapes of the two
        <iframe
          src={youtubePlayer(video.youtube!, { isSilent: true })}
          title={video.alt ?? "Video"}
          allow="autoplay; encrypted-media"
          tabIndex={-1}
          aria-hidden="true"
          onLoad={() => setReady(true)}
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 border-0"
          style={{
            aspectRatio: `${video.width} / ${video.height}`,
            width: `max(100cqw, 100cqh * ${video.width / video.height})`,
          }}
        />
      )}
      {poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={poster}
          alt={video.alt ?? ""}
          aria-hidden={video.alt ? undefined : true}
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute inset-0 size-full object-cover opacity-100 transition-opacity duration-300 group-[.is-video-ready]:opacity-0"
        />
      )}
    </div>
  );
}
