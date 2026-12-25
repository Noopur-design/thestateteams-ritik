"use client";

import clsx from "clsx";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";

type SegmentedControlsProps = {
  /** What the choice is about, for screen readers */
  label: string;
  tabs: ReactNode[];
  /** Content of each tab: only the selected one is shown */
  panels?: ReactNode[];
  /** Leave out to let the component remember the choice itself */
  selected?: number;
  onSelect?: (index: number) => void;
  /** Shown between the tabs and the panels */
  children?: ReactNode;
  className?: string;
  /** The pill around all tabs */
  trackClassName?: string;
  /** The pill that slides behind the selected tab */
  indicatorClassName?: string;
  tabClassName?: string;
  panelClassName?: string;
  /** Smaller tabs on small screens */
  compact?: boolean;
};

/** A row of tabs in one pill, with a coloured background that slides to the selected tab */
export function SegmentedControls({
  label,
  tabs,
  panels,
  selected: controlled,
  onSelect,
  children,
  className,
  trackClassName = "bg-neutral-500",
  indicatorClassName = "bg-forest-500",
  tabClassName = "grow px-5",
  panelClassName,
  compact,
}: SegmentedControlsProps) {
  const id = useId();
  const [own, setOwn] = useState(0);
  const selected = controlled ?? own;
  const track = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const panelsBox = useRef<HTMLDivElement>(null);
  /** What was showing just before a click, so the panels can animate from there */
  const previous = useRef<{ index: number; height: number } | null>(null);
  const [indicator, setIndicator] = useState<CSSProperties>();

  const select = (index: number) => {
    if (index === selected) return;
    previous.current = { index: selected, height: panelsBox.current?.offsetHeight ?? 0 };
    setOwn(index);
    onSelect?.(index);
    buttons.current[index]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const last = tabs.length - 1;
    let index = selected;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") index = selected === last ? 0 : selected + 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") index = selected === 0 ? last : selected - 1;
    else if (event.key === "Home") index = 0;
    else if (event.key === "End") index = last;
    else return;
    event.preventDefault();
    select(index);
    buttons.current[index]?.focus();
  };

  // Keeps the coloured background behind the selected tab, also when the window or the font changes
  useEffect(() => {
    const place = () => {
      const tab = buttons.current[selected];
      if (tab) setIndicator({ left: tab.offsetLeft, top: tab.offsetTop, width: tab.offsetWidth, height: tab.offsetHeight });
    };
    const observer = new ResizeObserver(place);
    if (track.current) observer.observe(track.current);
    return () => observer.disconnect();
  }, [selected]);

  // The new panel slides in from the side of its tab while the box grows or shrinks to fit it
  useLayoutEffect(() => {
    const from = previous.current;
    const box = panelsBox.current;
    previous.current = null;
    if (!from || !box) return;
    const animations = gsap.context(() => {
      gsap.fromTo(
        box.children[selected],
        { xPercent: selected > from.index ? 4 : -4, opacity: 0 },
        { xPercent: 0, opacity: 1, duration: 0.25, ease: "power2.out", clearProps: "all" },
      );
      gsap.from(box, { height: from.height, duration: 0.25, ease: "power2.inOut", clearProps: "height" });
    });
    return () => animations.revert();
  }, [selected]);

  return (
    <div className={clsx("inline-flex max-w-full flex-col", className)}>
      <div
        ref={track}
        role="tablist"
        aria-label={label}
        className={clsx("relative inline-flex shrink-0 flex-nowrap overflow-hidden rounded-full p-1", compact && "max-sm:p-0.5", trackClassName)}
      >
        <div
          aria-hidden="true"
          style={indicator}
          className={clsx("pointer-events-none absolute rounded-full transition-[left,width,top,height] duration-200 ease-out", indicatorClassName)}
        />
        {tabs.map((tab, i) => (
          <button
            key={i}
            ref={(button) => void (buttons.current[i] = button)}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === selected}
            aria-controls={panels && `${id}-panel-${i}`}
            tabIndex={i === selected ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={onKeyDown}
            className={clsx(
              "c-segmented-tab text-md-medium relative z-1 flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-full py-2 text-center text-forest-500 transition-colors duration-200",
              compact && "max-sm:min-h-[34px] max-sm:px-3.5 max-sm:py-1",
              tabClassName,
            )}
          >
            {tab}
          </button>
        ))}
      </div>
      {children}
      {panels && (
        <div ref={panelsBox} className="overflow-hidden">
          {panels.map((panel, i) => (
            <div key={i} role="tabpanel" id={`${id}-panel-${i}`} aria-labelledby={`${id}-tab-${i}`} hidden={i !== selected} className={panelClassName}>
              {panel}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
