"use client";

import { Monitor, Rss, Smartphone } from "lucide-react";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SegmentedControls } from "@/components/ui/SegmentedControls";
import { prefersReducedMotion } from "@/lib/device";
import { smoothScroll } from "@/lib/smooth-scroll";
import type { UpdateGroup } from "@/lib/updates";

type Item = { slug: string; groups: UpdateGroup[]; article: ReactNode };

const filters: { group?: UpdateGroup; label: string; icon: typeof Rss }[] = [
  { label: "Latest", icon: Rss },
  { group: "mobile", label: "Mobile", icon: Smartphone },
  { group: "web", label: "Web", icon: Monitor },
];

/** The filter in the address, e.g. /whats-new?group=web */
const readFilter = () => {
  const group = new URLSearchParams(window.location.search).get("group");
  return Math.max(
    0,
    filters.findIndex((filter) => filter.group && filter.group === group),
  );
};

/** All product updates below each other, with buttons to show only those for mobile or web */
export function UpdatesListing({ items }: { items: Item[] }) {
  const [selected, setSelected] = useState(0);
  const results = useRef<HTMLDivElement>(null);
  const { group } = filters[selected];

  // The address decides what is shown when the page opens and with the browser's back and forward buttons
  useEffect(() => {
    const sync = () => setSelected(readFilter());
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const select = (index: number) => {
    const { group } = filters[index];
    window.history.pushState(null, "", group ? `/whats-new?group=${group}` : "/whats-new");
    setSelected(index);
  };

  // The new list moves up into place. Until then the page keeps its height, so it does not jump.
  const shown = useRef({ selected, height: 0 });
  useLayoutEffect(() => {
    const box = results.current;
    if (!box) return;
    const { selected: last, height } = shown.current;
    shown.current = { selected, height: box.offsetHeight };
    smoothScroll.resize();
    if (last === selected || prefersReducedMotion()) return;

    box.style.minHeight = `${height}px`;
    box.classList.add("is-entering");
    const settle = () => {
      box.classList.remove("is-entering");
      box.style.minHeight = "";
      smoothScroll.resize();
    };
    const onEnd = (event: AnimationEvent) => event.target === box.lastElementChild && settle();
    box.addEventListener("animationend", onEnd);
    return () => {
      box.removeEventListener("animationend", onEnd);
      settle();
    };
  }, [selected]);

  return (
    <div className="c-whats-new-listing flex flex-col items-center gap-fluid-2xl">
      <div className="enter-fade-up flex justify-center">
        <SegmentedControls
          label="Product updates"
          tabs={filters.map(({ label, icon: Icon }) => (
            <Fragment key={label}>
              <Icon className="size-6 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{label}</span>
            </Fragment>
          ))}
          selected={selected}
          onSelect={select}
          trackClassName="bg-white"
          indicatorClassName="bg-slate"
          tabClassName="gap-2 px-[18px]"
        />
      </div>
      <div ref={results} className="enter-fade-up mx-auto flex flex-col items-center" data-whats-new-results="">
        {items
          .filter(({ groups }) => !group || groups.includes(group))
          .map(({ slug, article }, i) => (
            <Fragment key={slug}>
              {i > 0 && <Line />}
              {article}
            </Fragment>
          ))}
      </div>
    </div>
  );
}

/** Connects two updates */
const Line = () => (
  <div
    className="relative mb-5 h-[100px] w-px shrink-0 bg-slate after:absolute after:bottom-0 after:left-1/2 after:h-2 after:w-2 after:-translate-x-1/2 after:rounded-full after:bg-slate"
    aria-hidden="true"
  />
);
