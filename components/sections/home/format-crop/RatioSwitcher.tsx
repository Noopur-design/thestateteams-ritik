"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Media } from "@/components/ui/Media";
import { prefersReducedMotion } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import type { ImageData } from "@/lib/types";

// `height` is how much of the 16:9 stage the crop fills, in %
const formats = [
  { name: "16:9", ratio: 16 / 9, height: 100 },
  { name: "4:5", ratio: 4 / 5, height: (461 / 693) * 100 },
  { name: "9:16", ratio: 9 / 16, height: 100 },
];
const PAUSE = 1500; // ms before it moves on by itself

/** Tabs that crop a picture to 16:9, 4:5 or 9:16. Moves on by itself while it is on screen. */
export function RatioSwitcher({ image }: { image: ImageData }) {
  const [selected, setSelected] = useState(0);
  // The format that is on screen. Follows `selected` a moment later, when the picture starts to change shape.
  const [shown, setShown] = useState(0);
  const [isMoving, setMoving] = useState(false);
  const [isVisible, setVisible] = useState(false);
  const [choices, setChoices] = useState(0);

  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const tablist = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline>(null);

  const select = (index: number) => {
    setChoices((count) => count + 1);
    if (index === selected) return;
    setSelected(index);
    gsap.to(indicator.current, { ...tabBox(tablist.current!, index), duration: 0.35, ease: "power2.out" });

    const { ratio, height } = formats[index];
    const size = { width: `${height * ratio * (9 / 16)}%`, height: `${height}%` };
    timeline.current?.kill();
    gsap.set(picture.current, { scale: 1 });
    if (prefersReducedMotion()) {
      gsap.set(frame.current, size);
      setShown(index);
      return;
    }
    const isShrinking = shown === 0 && index === 1;
    setMoving(true);
    timeline.current = gsap
      .timeline({ onComplete: () => setMoving(false) })
      .to(picture.current, { scale: isShrinking ? 1.06 : 0.94, duration: 0.22, ease: "power2.out" })
      .add(() => setShown(index))
      .to(frame.current, { ...size, duration: 0.7, ease: "power2.inOut" })
      .to(picture.current, { scale: 1, duration: 0.7, ease: "power2.inOut" }, "<");
  };

  // Choosing a tab restarts the countdown
  useEffect(() => {
    if (!isVisible || isMoving || prefersReducedMotion()) return;
    const timer = setTimeout(() => select((selected + 1) % formats.length), PAUSE);
    return () => clearTimeout(timer);
  }, [isVisible, isMoving, choices]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      timeline.current?.kill();
    };
  }, []);

  // Puts the white pill under the selected tab, also when the tabs change size
  useEffect(() => {
    const tabs = tablist.current!;
    const observer = new ResizeObserver(() => {
      const index = [...tabs.querySelectorAll("[role=tab]")].findIndex((tab) => tab.ariaSelected === "true");
      gsap.set(indicator.current, tabBox(tabs, index));
    });
    observer.observe(tabs);
    return () => observer.disconnect();
  }, []);

  const onKeyDown = (event: KeyboardEvent) => {
    const step = (by: number) => (selected + by + formats.length) % formats.length;
    const targets: Record<string, number | undefined> = {
      ArrowRight: step(1),
      ArrowDown: step(1),
      ArrowLeft: step(-1),
      ArrowUp: step(-1),
      Home: 0,
      End: formats.length - 1,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    getTab(tablist.current!, next).focus();
  };

  return (
    <div ref={root} className="grid grid-cols-14 gap-gutter max-md:hidden">
      <div className="relative col-span-12 col-start-2 aspect-video">
        <div className="heading-md pointer-events-none absolute inset-0 grid grid-cols-3 items-center text-center text-forest-500" aria-hidden="true">
          <p>Auto</p>
          <p className="col-start-3">Reframe</p>
        </div>

        <div className="absolute inset-0 isolate [clip-path:inset(0_round_var(--radius-lg))]">
          <div ref={frame} className="absolute top-1/2 left-1/2 size-full -translate-1/2">
            <div ref={picture} className="size-full origin-center [clip-path:inset(0_round_var(--radius-lg))]">
              <Media image={image} className="size-full" sizes="(min-width: 1000px) 70vw, 100vw" />
            </div>
          </div>
        </div>

        <div
          ref={tablist}
          role="tablist"
          aria-label="Crop ratio"
          // The 4:5 crop does not reach the tabs, so there they lie on the page instead of on the picture
          data-theme={formats[shown].name === "4:5" ? "page" : "media"}
          onKeyDown={onKeyDown}
          className="group/tabs absolute top-5 left-1/2 z-2 flex -translate-x-1/2 items-center overflow-hidden rounded-full p-1 backdrop-blur-[25px] transition-colors duration-300 data-[theme=media]:bg-white/7 data-[theme=page]:bg-forest-500/7"
        >
          <div ref={indicator} className="pointer-events-none absolute rounded-full bg-white" aria-hidden="true" />
          {formats.map(({ name }, index) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={index === selected}
              tabIndex={index === selected ? 0 : -1}
              onClick={() => select(index)}
              className="text-lg relative z-1 flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-full px-4.5 py-3 text-forest-500 transition-colors duration-300 group-data-[theme=media]/tabs:not-aria-selected:text-white/50"
            >
              {name}
            </button>
          ))}
          <span className="flex size-11 shrink-0 items-center justify-center text-white transition-colors duration-300 group-data-[theme=page]/tabs:text-bolt">
            <SparklesIcon className="h-5 w-auto" />
          </span>
        </div>
      </div>
    </div>
  );
}

const getTab = (tablist: HTMLElement, index: number) => tablist.querySelectorAll<HTMLElement>("[role=tab]")[index];

/** Position and size of a tab inside the tab bar */
function tabBox(tablist: HTMLElement, index: number) {
  const tab = getTab(tablist, index);
  return { left: tab.offsetLeft, top: tab.offsetTop, width: tab.offsetWidth, height: tab.offsetHeight };
}

const SparklesIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="20" height="23" viewBox="0 0 20 23" fill="currentColor" aria-hidden="true">
    <path d="M14.9745 12.855L11.4014 11.2956C10.5381 10.9182 9.84882 10.2289 9.4714 9.36554L7.912 5.79247C7.78996 5.51449 7.39898 5.51449 7.27694 5.79247L5.71753 9.36554C5.34011 10.2289 4.65081 10.9182 3.78749 11.2956L0.207639 12.8573C-0.0680818 12.977 -0.0703418 13.3703 0.207639 13.4923L3.84851 15.1014C4.70957 15.4834 5.39661 16.1749 5.76951 17.0405L7.2792 20.5458C7.39898 20.8238 7.79448 20.826 7.91426 20.5458L9.4714 16.9772C9.84882 16.1139 10.5381 15.4246 11.4014 15.0472L14.9745 13.4878C15.2525 13.3658 15.2525 12.9748 14.9745 12.8527V12.855Z" />
    <path d="M19.4478 6.08864L17.3821 5.18689C16.8827 4.96993 16.4849 4.56991 16.2679 4.07271L15.3662 2.00706C15.2961 1.8466 15.0701 1.8466 15.0001 2.00706L14.0983 4.07271C13.8814 4.57217 13.4814 4.96993 12.9842 5.18689L10.9162 6.08864C10.7558 6.1587 10.7558 6.3847 10.9162 6.45476L13.0203 7.38588C13.5175 7.6051 13.9153 8.00738 14.13 8.50684L15.0023 10.5318C15.0724 10.6923 15.3007 10.6923 15.3707 10.5318L16.2702 8.47068C16.4872 7.97122 16.8872 7.57346 17.3844 7.3565L19.45 6.45476C19.6105 6.3847 19.6105 6.1587 19.45 6.08864H19.4478Z" />
    <path d="M15.972 18.2993L14.8615 17.8141C14.593 17.6973 14.3792 17.482 14.2625 17.2145L13.7778 16.1028C13.7401 16.0165 13.6186 16.0165 13.5809 16.1028L13.0962 17.2145C12.9795 17.4833 12.7645 17.6973 12.4972 17.8141L11.3855 18.2993C11.2992 18.337 11.2992 18.4587 11.3855 18.4964L12.5166 18.9974C12.7839 19.1154 12.9978 19.3319 13.1132 19.6007L13.5821 20.6904C13.6198 20.7768 13.7425 20.7768 13.7802 20.6904L14.2637 19.5812C14.3804 19.3124 14.5954 19.0984 14.8627 18.9816L15.9732 18.4964C16.0595 18.4587 16.0595 18.337 15.9732 18.2993H15.972Z" />
  </svg>
);
