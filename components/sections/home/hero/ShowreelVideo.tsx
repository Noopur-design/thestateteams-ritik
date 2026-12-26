"use client";

import { useState } from "react";

const VIDEO_ID = "ab2e-vBZUdM";

/** A restrained showreel: a thin-framed vertical poster that loads the real Short only on play. */
export function ShowreelVideo() {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="c-reel">
      {playing ? (
        <iframe
          className="c-reel_embed"
          src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&playsinline=1&rel=0&modestbranding=1`}
          title="ClipBomber showreel"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
        />
      ) : (
        <button type="button" className="c-reel_play" onClick={() => setPlaying(true)} aria-label="Play the ClipBomber showreel">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`}
            alt=""
            className="c-reel_poster"
            loading="eager"
            onError={(e) => (e.currentTarget.style.opacity = "0")}
          />
          <span className="c-reel_fill" aria-hidden="true" />
          <span className="c-reel_meta" aria-hidden="true">
            <span>Showreel</span>
            <span>1:04</span>
          </span>
          <span className="c-reel_btn" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M9 6.5v11a.7.7 0 0 0 1.05.6l9-5.5a.7.7 0 0 0 0-1.2l-9-5.5A.7.7 0 0 0 9 6.5Z" fill="currentColor" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
