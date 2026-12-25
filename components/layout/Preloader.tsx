"use client";

import { CustomEase } from "gsap/CustomEase";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { device } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { wait } from "@/lib/maths";
import { DISMISSED, isPreloaderSkipped, REVEAL } from "@/lib/page-entrance";

gsap.registerPlugin(CustomEase);

/**
 * "First Cut" — the intro. One long recording bar is swept by a green playhead
 * that slices it into nine vertical 9:16 clips; the whole light canvas then lifts
 * away like one last clip, uncovering the page. Plays once per browser tab; the
 * script in app/layout.tsx skips it after that, and reduced motion skips it too.
 */

/** The nine clips, in the order the playhead reaches them. Light tiles get a dark play mark. */
const CLIPS = [
  { color: "var(--color-lavender)", dark: false },
  { color: "var(--color-bolt)", dark: false },
  { color: "var(--color-orange)", dark: false },
  { color: "var(--color-gold)", dark: true },
  { color: "var(--color-purple)", dark: false },
  { color: "var(--color-aqua)", dark: true },
  { color: "var(--color-navy)", dark: false },
  { color: "var(--color-slate)", dark: false },
  { color: "var(--color-forest-500)", dark: false },
];

/** A fixed set of waveform bar heights, so the server and client render the same thing. */
const WAVE = Array.from({ length: 38 }, (_, i) => 0.28 + 0.62 * Math.abs(Math.sin(i * 0.9 + Math.cos(i * 0.5))));

const PlayMark = ({ dark }: { dark: boolean }) => (
  <svg className="c-preloader_play" viewBox="0 0 16 18" fill="none" aria-hidden="true">
    <path d="M14.5 7.3a1.6 1.6 0 0 1 0 2.8L3 16.8A1.6 1.6 0 0 1 .6 15.4V2a1.6 1.6 0 0 1 2.4-1.4Z" fill={dark ? "var(--color-forest-500)" : "#fff"} />
  </svg>
);

export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [isDone, setDone] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element) return;

    let timeline: gsap.core.Timeline | null = null;
    let safety = 0;
    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      element.removeAttribute("data-preloader");
      timeline?.kill();
      window.clearTimeout(safety);
      setDone(true);
      document.dispatchEvent(new Event(DISMISSED));
    };

    // Repeat visit, or reduced motion: no intro at all.
    if (isPreloaderSkipped() || device.get().isReducedMotion) {
      dismiss();
      return;
    }

    const q = <T extends Element>(selector: string) => element.querySelector<T>(selector);
    const panel = q<HTMLElement>(".c-preloader_panel");
    const bar = q<HTMLElement>(".c-preloader_bar");
    const playhead = q<HTMLElement>(".c-preloader_playhead");
    const spark = q<HTMLElement>(".c-preloader_spark");
    const track = q<HTMLElement>(".c-preloader_track");
    const timecode = q<HTMLElement>(".c-preloader_timecode");
    const clips = [...element.querySelectorAll<HTMLElement>(".c-preloader_clip")];
    const waves = [...element.querySelectorAll<HTMLElement>(".c-preloader_wave rect")];
    if (!panel || !bar || !playhead || !spark || !track || !timecode || !clips.length) {
      dismiss();
      return;
    }

    let cancelled = false;
    const brand = CustomEase.create("cbBrand", "0.645,0.045,0.355,1");
    const bounce = CustomEase.create("cbBounce", "0.17,0.67,0.3,1.33");
    const timecodeAt = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

    (async () => {
      // Wait for the font so the timecode does not reflow, but never hang on it.
      await Promise.race([document.fonts?.ready ?? Promise.resolve(), wait(400)]);
      if (cancelled || dismissed) return;

      // t=0: tell the rest of the page it may start getting ready underneath us.
      element.dataset.revealAt = String(performance.now());
      document.dispatchEvent(new Event(REVEAL));

      // Leave no matter what, well before the page's 3.7s instant-entrance mark.
      safety = window.setTimeout(dismiss, 3800);

      const sweepStart = 0.62;
      const sweepDuration = 1.35;
      const liftAt = 2.55;

      timeline = gsap.timeline({ onComplete: dismiss });

      // Beat A — the long recording builds, the playhead parks, the spark charges.
      timeline
        .set(playhead, { x: 0 })
        .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 0.42, ease: brand }, 0)
        .fromTo(waves, { scaleY: 0 }, { scaleY: 1, duration: 0.3, ease: "power2.out", stagger: 0.007 }, 0.12)
        .fromTo([playhead, timecode], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "power2.out" }, 0.1)
        .to(spark, { scale: 1.4, rotate: 20, duration: 0.14, ease: "power2.out" }, 0.42)
        .to(spark, { scale: 1, rotate: 0, duration: 0.16, ease: "power2.in" }, 0.56);

      // Beat B — one decisive pass; each clip stands up as the playhead crosses it.
      timeline.to(playhead, { x: () => track.clientWidth, duration: sweepDuration, ease: brand }, sweepStart);
      clips.forEach((clip, i) => {
        const at = sweepStart + ((i + 0.5) / clips.length) * sweepDuration;
        timeline!
          .fromTo(clip, { scaleY: 0, y: 12, autoAlpha: 0 }, { scaleY: 1, y: 0, autoAlpha: 1, duration: 0.38, ease: bounce }, at)
          .fromTo(clip.querySelector(".c-preloader_flash")!, { autoAlpha: 0 }, { autoAlpha: 0.9, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.inOut" }, at);
      });
      const counter = { value: 0 };
      timeline
        .to(counter, { value: 2892, duration: sweepDuration, ease: brand, onUpdate: () => (timecode.textContent = timecodeAt(counter.value)) }, sweepStart)
        .call(() => (timecode.textContent = "× 9"), undefined, sweepStart + sweepDuration + 0.02);

      // Beat C — the canvas leaves as one giant clip, over the page already fading in.
      timeline
        .to([bar, playhead, timecode], { autoAlpha: 0, duration: 0.22, ease: "power2.in" }, liftAt - 0.12)
        .to(clips, { yPercent: -155, rotate: (i: number) => -5 + i * 1.3, transformOrigin: "center", duration: 0.5, ease: "power3.in", stagger: 0.03 }, liftAt)
        .to(panel, { yPercent: -100, duration: 0.66, ease: "power4.inOut" }, liftAt + 0.05)
        .to(panel, { borderBottomLeftRadius: 28, borderBottomRightRadius: 28, duration: 0.3, ease: "power2.out" }, liftAt + 0.05);

    })();

    return () => {
      cancelled = true;
      timeline?.kill();
      window.clearTimeout(safety);
    };
  }, []);

  if (isDone) return null;
  return (
    <div ref={root} className="c-preloader" data-preloader="" data-lenis-prevent="true" role="presentation">
      <span className="sr-only">Loading ClipBomber</span>
      <div className="c-preloader_panel">
        <div className="c-preloader_stage">
          <div className="c-preloader_track">
            <div className="c-preloader_cut">
              <ul className="c-preloader_clips">
                {CLIPS.map((clip, i) => (
                  <li key={i} className="c-preloader_clip" style={{ "--clip": clip.color } as CSSProperties}>
                    <PlayMark dark={clip.dark} />
                    <span className="c-preloader_flash" />
                  </li>
                ))}
              </ul>
              <div className="c-preloader_bar">
                <svg className="c-preloader_wave" viewBox="0 0 380 56" preserveAspectRatio="none" aria-hidden="true">
                  {WAVE.map((h, i) => (
                    <rect
                      key={i}
                      x={i * 10 + 3}
                      y={(28 - (h * 44) / 2).toFixed(2)}
                      width={4}
                      height={(h * 44).toFixed(2)}
                      rx={2}
                      fill={i % 7 === 3 ? "var(--color-slate)" : "#fff"}
                      opacity={i % 7 === 3 ? 0.9 : 0.22}
                    />
                  ))}
                </svg>
              </div>
              <div className="c-preloader_playhead" aria-hidden="true">
                <span className="c-preloader_head" />
                <span className="c-preloader_spark">
                  <svg viewBox="-1.2 -1.2 2.4 2.4" fill="none" aria-hidden="true">
                    <path d="M.78-1.02Q.81-.81 1.02-.78Q.81-.75.78-.54Q.75-.75.54-.78Q.75-.81.78-1.02Z" transform="scale(1.1)" fill="var(--color-slate)" />
                  </svg>
                </span>
              </div>
            </div>
            <div className="c-preloader_timecode" aria-hidden="true">
              00:00
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
