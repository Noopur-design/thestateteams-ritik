"use client";

import { useState } from "react";

/** The hero showreel. A light poster facade loads the real YouTube Short only when played, to keep the hero fast. */
const VIDEO_ID = "ab2e-vBZUdM";

export function HeroVideo() {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="c-hero-video">
      {playing ? (
        <iframe
          className="c-hero-video_embed"
          src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&playsinline=1&rel=0&modestbranding=1`}
          title="ClipBomber showreel"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
        />
      ) : (
        <button type="button" className="c-hero-video_play" onClick={() => setPlaying(true)} aria-label="Play the ClipBomber showreel">
          {/* Loads for visitors; a brand panel sits behind in case it is slow */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`}
            alt=""
            className="c-hero-video_poster"
            loading="eager"
            onError={(e) => (e.currentTarget.style.opacity = "0")}
          />
          <span className="c-hero-video_scrim" aria-hidden="true" />
          <span className="c-hero-video_button" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M8 5.5v13a1 1 0 0 0 1.5.87l11-6.5a1 1 0 0 0 0-1.74l-11-6.5A1 1 0 0 0 8 5.5Z" fill="currentColor" />
            </svg>
          </span>
          <span className="c-hero-video_label">Watch the showreel</span>
        </button>
      )}
    </div>
  );
}
