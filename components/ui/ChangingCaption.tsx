"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { observeInView } from "@/lib/in-view";
import { motionPaused } from "@/lib/motion";
import { captionColors, type CaptionColor } from "./caption-colors";

const SECONDS_PER_WORD = 2.4;

/** A marked word that changes every few seconds. Screen readers only get the first one. */
export function ChangingCaption({ words, colors }: { words: string[]; colors: CaptionColor[] }) {
  const box = useRef<HTMLSpanElement>(null);
  const word = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const [boxEl, wordEl] = [box.current, word.current];
    if (!boxEl || !wordEl) return;
    boxEl.classList.add("is-marked");
    if (prefersReducedMotion()) return;

    let index = 0;
    let isInView = true;
    let timeline: gsap.core.Timeline | undefined;

    const next = () => {
      if (!isInView || document.hidden || motionPaused.get()) return;
      index = (index + 1) % words.length;
      const clip = wordEl.parentElement!;
      const before = clip.offsetWidth;
      timeline = gsap
        .timeline({ onComplete: () => void gsap.set(clip, { clearProps: "width" }) })
        .to(wordEl, { yPercent: -105, duration: 0.22, ease: "power2.in" })
        .add(() => {
          wordEl.textContent = words[index];
          boxEl.style.setProperty("--caption-color", captionColors[colors[index % colors.length]]);
          gsap.set(clip, { clearProps: "width" });
          gsap.from(clip, { width: before, duration: 0.35, ease: "power3.out" });
        })
        .fromTo(wordEl, { yPercent: 105 }, { yPercent: 0, duration: 0.35, ease: "power3.out" });
    };

    const timer = window.setInterval(next, SECONDS_PER_WORD * 1000);
    const stopWatching = observeInView(boxEl, (value) => (isInView = value), { className: "" });
    return () => {
      window.clearInterval(timer);
      stopWatching();
      timeline?.kill();
    };
  }, [words, colors]);

  return (
    <>
      <span className="sr-only">{words[0]}</span>
      <span ref={box} aria-hidden="true" className="c-caption" style={{ "--caption-color": captionColors[colors[0]] } as CSSProperties}>
        <span className="c-caption_words">
          <span ref={word} className="c-caption_word">
            {words[0]}
          </span>
        </span>
      </span>
    </>
  );
}
