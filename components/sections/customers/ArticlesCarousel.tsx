"use client";

import { BlossomCarousel, type BlossomCarouselHandle } from "@blossom-carousel/react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useStore } from "@/hooks/useStore";
import { device, prefersReducedMotion } from "@/lib/device";
import { articleIds } from "./article-ids";

const TIME_PER_ARTICLE = 4000;

/** Articles that move on by themselves, with a bar per article that fills up. `children` are the slides. */
export function ArticlesCarousel({ count, children }: { count: number; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const carousel = useRef<BlossomCarouselHandle>(null);
  const isScrollingByItself = useRef(false);
  const [active, setActive] = useState(0);
  const [restarts, setRestarts] = useState(0);
  const [isOnScreen, setOnScreen] = useState(false);
  const [isTouched, setTouched] = useState(false);
  const { isReducedMotion } = useStore(device, serverDevice);

  useEffect(() => {
    const track = carousel.current?.element;
    if (!root.current || !track) return;
    const slides = [...track.children];
    const abort = new AbortController();
    const { signal } = abort;
    let [isInView, isPointerDown] = [false, false];
    let isScrolling = false;

    const sync = () => {
      setOnScreen(isInView && !document.hidden);
      setTouched(isPointerDown || isScrolling);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
        sync();
      },
      { threshold: 0.4 },
    );
    observer.observe(root.current);

    const showSlide = (index: number) => index >= 0 && setActive(index);
    /** The browser and the drag script both tell which slide the track is about to stop at */
    const onSnap = (event: Event) => {
      const { snapTargetInline, detail } = event as Event & { snapTargetInline?: Element; detail?: { snapTargetInline?: Element } };
      const target = snapTargetInline ?? detail?.snapTargetInline;
      showSlide(slides.findIndex((slide) => target && slide.contains(target)));
    };
    const onScroll = () => {
      if (isPointerDown || isScrollingByItself.current || isScrolling) return;
      isScrolling = true;
      sync();
    };
    const onScrollEnd = () => {
      isScrollingByItself.current = false;
      isScrolling = false;
      sync();
      if (!isPointerDown) showSlide(findNearest(track, slides));
    };
    const setPointerDown = (isDown: boolean) => () => {
      if (isPointerDown === isDown) return;
      isPointerDown = isDown;
      sync();
    };

    track.addEventListener("scroll", onScroll, { signal });
    track.addEventListener("scrollend", onScrollEnd, { signal });
    track.addEventListener("scrollsnapchanging", onSnap, { signal });
    track.addEventListener("scrollsnapchange", onSnap, { signal });
    track.addEventListener("pointerdown", setPointerDown(true), { signal });
    window.addEventListener("pointerup", setPointerDown(false), { signal });
    window.addEventListener("pointercancel", setPointerDown(false), { signal });
    document.addEventListener("visibilitychange", sync, { signal });
    return () => {
      abort.abort();
      observer.disconnect();
    };
  }, []);

  /** Only moves the row: scrollIntoView (also used by the carousel's own next()) would move the page while the visitor reads */
  const showNext = useCallback(() => {
    const track = carousel.current?.element;
    if (!track) return;
    isScrollingByItself.current = true;
    const next = (active + 1) % count;
    const step = track.children[next].getBoundingClientRect().left - track.children[0].getBoundingClientRect().left;
    track.scrollTo({ left: step, behavior: "smooth" });
  }, [active, count]);

  const choose = (index: number) => {
    if (index === active) return setRestarts((current) => current + 1);
    setActive(index);
    isScrollingByItself.current = true;
    const slide = carousel.current?.element?.children[index];
    slide?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest", inline: "start" });
  };

  return (
    <div ref={root} className="c-articles-carousel my-fluid-xl">
      <div className="md:container-sm max-md:contents">
        <div className="max-md:contents md:relative md:overflow-hidden md:rounded-lg md:bg-neutral-500">
          <div className="c-articles-carousel_progress flex gap-2 max-md:hidden" role="tablist" aria-label="Articles">
            {Array.from({ length: count }, (_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                id={articleIds(i).tab}
                aria-controls={articleIds(i).panel}
                aria-selected={i === active}
                aria-label={`Show article ${i + 1} of ${count}`}
                className="relative h-6 w-12 shrink-0 cursor-pointer"
                onClick={() => choose(i)}
              >
                <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 overflow-hidden rounded-[5px] bg-forest-500/20">
                  <ProgressFill
                    state={i < active ? "done" : i === active ? "active" : "upcoming"}
                    restarts={i === active ? restarts : 0}
                    isPlaying={isOnScreen && !isTouched}
                    isReduced={isReducedMotion}
                    onFull={showNext}
                  />
                </span>
              </button>
            ))}
          </div>
          <BlossomCarousel ref={carousel} className="c-articles-carousel_track">
            {children}
          </BlossomCarousel>
        </div>
      </div>
    </div>
  );
}

const serverDevice = { isReducedMotion: false, isTouchScreen: false, isTouchOrSmall: false, isPortrait: false };

/** The slide whose left side is closest to the left side of the track */
function findNearest(track: Element, slides: Element[]) {
  const distances = slides.map((slide) => Math.abs(slide.getBoundingClientRect().left - track.getBoundingClientRect().left));
  return distances.indexOf(Math.min(...distances));
}

type FillProps = {
  state: "done" | "active" | "upcoming";
  /** Goes up when the bar has to start again */
  restarts: number;
  isPlaying: boolean;
  isReduced: boolean;
  onFull: () => void;
};

/** The dark part of a bar. It works as the timer: when it is full the next article is shown. */
function ProgressFill({ state, restarts, isPlaying, isReduced, onFull }: FillProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const timer = useRef<Animation>(null);
  const handleFull = useRef(onFull);

  useEffect(() => {
    handleFull.current = onFull;
  }, [onFull]);

  useEffect(() => {
    const fill = ref.current;
    if (!fill) return;

    if (state === "active" && !isReduced) {
      const animation = fill.animate([{ width: "0%" }, { width: "100%" }], { duration: TIME_PER_ARTICLE, fill: "forwards" });
      animation.pause();
      animation.onfinish = () => handleFull.current();
      timer.current = animation;
      return () => {
        fill.style.width = `${(animation.effect?.getComputedTiming().progress ?? 0) * 100}%`;
        animation.cancel();
        timer.current = null;
      };
    }

    const from = fill.style.width;
    fill.style.width = state === "upcoming" ? "0%" : "100%";
    if (state !== "done" || isReduced || !parseFloat(from)) return;
    // Left before it was full: quickly fill the rest
    const animation = fill.animate([{ width: from }, { width: "100%" }], { duration: 320, easing: "ease-out" });
    return () => animation.cancel();
  }, [state, restarts, isReduced]);

  useEffect(() => {
    if (timer.current?.playState === "finished") return;
    if (isPlaying) timer.current?.play();
    else timer.current?.pause();
  }, [isPlaying, state, restarts, isReduced]);

  return <span ref={ref} className="block h-full w-0 bg-forest-500" />;
}
