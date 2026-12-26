"use client";

import clsx from "clsx";
import { useState, type ReactNode } from "react";
import { useBehaviour } from "@/hooks/useBehaviour";
import { useStore } from "@/hooks/useStore";
import { smoothScroll } from "@/lib/smooth-scroll";
import { currentStory, stories } from "./hero/stories";
import { FontSample, fonts, type FontName } from "./island/fonts";

const pill = "rounded-full shadow-[0_8px_50px_rgba(0,0,0,0.05)]";

/**
 * The pill at the bottom of the screen. Next to the hero carousel it shows what each story is about;
 * further down it turns into a timeline of the page. Island.behaviour switches between the two.
 */
export function Island() {
  const ref = useBehaviour(() => import("./island/Island.behaviour"), { when: "idle" });
  return (
    <div ref={ref} className="c-island pointer-events-none fixed bottom-[80px] left-1/2 z-40 -translate-x-1/2 sm:bottom-[40px]" data-mode="phrase">
      <span className="sr-only" role="status" data-island-status="">
        Create {stories[0].phrase}
      </span>
      <div className="relative w-max max-w-[calc(100vw-2rem)]" data-island-shell="">
        <div
          className={clsx("flex w-[633px] max-w-full items-center gap-5 bg-white py-2.5 pr-2.5 pl-6 md:py-4 md:pr-4 md:pl-7", pill)}
          data-island-phrase=""
        >
          <div className="text-lg flex min-w-0 flex-1 items-baseline gap-[0.25em] max-[374px]:text-[17px] md:text-[22px]" data-island-copy="">
            <span className="shrink-0 text-forest-500">Create</span>
            <Phrase />
          </div>
          <div className="flex shrink-0 items-center gap-2" data-island-tools="">
            <Colors />
            <Font />
          </div>
        </div>
        <Timeline />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- the phrase of the current story

/** The phrase moves up to make room for the next one */
function Phrase() {
  const story = useStore(currentStory, 0);
  const [{ current, previous }, setPhrases] = useState<{ current: number; previous?: number }>({ current: story });
  if (story !== current) setPhrases({ current: story, previous: current });

  return (
    <div className="h-[1.35em] min-w-0 flex-1 overflow-hidden leading-[135%] whitespace-nowrap text-forest-300">
      <div key={current} className={clsx("w-max", previous !== undefined && "c-island_ticker")}>
        {previous !== undefined && <div aria-hidden="true">{stories[previous].phrase}</div>}
        <div>{stories[current].phrase}</div>
      </div>
    </div>
  );
}

const Tip = ({ children }: { children: string }) => <span className="c-island_tip">{children}</span>;

/** The two colours of the story, with their codes on hover */
function Colors() {
  const { colors } = stories[useStore(currentStory, 0)];
  return (
    <div className="flex h-[41px] items-center gap-1.5 rounded-full bg-neutral-300 pr-2 pl-2.5">
      <svg className="shrink-0 text-forest-500" width="14" height="17" viewBox="0 0 14 17" fill="none" aria-hidden="true">
        <path
          d="M2.84383 0.953618L3.81447 0L9.65538 5.84091C9.91649 6.10202 10.047 6.42557 10.047 6.81156C10.047 7.19755 9.91649 7.52109 9.65538 7.7822L6.41989 11.0177C6.15878 11.2788 5.83523 11.4094 5.44925 11.4094C5.06326 11.4094 4.73971 11.2788 4.4786 11.0177L1.24311 7.7822C0.981999 7.52109 0.851445 7.19755 0.851445 6.81156C0.851445 6.42557 0.981999 6.10202 1.24311 5.84091L4.4786 2.58839L2.84383 0.953618ZM5.44925 3.55904L2.19673 6.81156H8.70176L5.44925 3.55904ZM10.6175 11.1795C10.3507 10.9127 10.2173 10.592 10.2173 10.2173C10.2173 9.97893 10.2883 9.7235 10.4302 9.45104C10.5721 9.17857 10.7282 8.92314 10.8985 8.68474C11.0007 8.5485 11.1085 8.4066 11.222 8.25901C11.3356 8.11143 11.4548 7.96952 11.5796 7.83329C11.7045 7.96952 11.8237 8.11143 11.9373 8.25901C12.0508 8.4066 12.1586 8.5485 12.2608 8.68474C12.4311 8.92314 12.5872 9.17857 12.7291 9.45104C12.871 9.7235 12.942 9.97893 12.942 10.2173C12.942 10.592 12.8086 10.9127 12.5418 11.1795C12.275 11.4463 11.9543 11.5796 11.5796 11.5796C11.205 11.5796 10.8843 11.4463 10.6175 11.1795ZM0 16.3477V13.6231H13.6231V16.3477H0Z"
          fill="currentColor"
        />
      </svg>
      <span className="relative h-[27px] w-[42px]">
        {colors.map((color, i) => (
          <span
            key={i}
            className={clsx(
              "group pointer-events-auto absolute top-0 size-[27px] rounded-full ease-out motion-safe:transition-colors motion-safe:duration-500",
              i === 0 ? "left-0" : "left-[15px] z-1",
            )}
            style={{ backgroundColor: color }}
          >
            <Tip>{color}</Tip>
          </span>
        ))}
      </span>
    </div>
  );
}

/** The font of the story, with its name on hover */
function Font() {
  const { font } = stories[useStore(currentStory, 0)];
  return (
    <div className="flex h-[41px] items-center gap-1 rounded-full bg-neutral-300 pr-1.5 pl-2.5 max-sm:hidden" aria-hidden="true">
      <span className="text-sm px-0.5 text-forest-500">Tt</span>
      <span className="group pointer-events-auto relative h-[31px] w-[42px] rounded-full bg-white text-black">
        <Tip>{fonts[font].label}</Tip>
        {(Object.keys(fonts) as FontName[]).map((name) => (
          <span
            key={name}
            className={clsx(
              "absolute inset-0 flex items-center justify-center ease-out motion-safe:transition-opacity motion-safe:duration-500",
              name !== font && "opacity-0",
            )}
          >
            <FontSample name={name} />
          </span>
        ))}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------- the timeline of the page

const sections = [
  { name: "define", label: "Discover", target: "[data-hero-carousel]" },
  { name: "create", label: "Produce", target: "[data-island-section=create]" },
  { name: "collaborate", label: "Deliver", target: "[data-island-section=collaborate]" },
];

function goTo(selector: string) {
  const target = document.querySelector<HTMLElement>(selector);
  if (target) smoothScroll.scrollToElement(target);
}

function Timeline() {
  const row = "flex items-center justify-between p-2.5 whitespace-nowrap";
  const label = "rounded-full px-3 py-1.5";
  return (
    <>
      <div
        className={clsx("text-md-medium relative w-[510px] max-w-full bg-[#081D1F] text-white", row, pill)}
        style={{ opacity: 0, visibility: "hidden" }}
        data-island-timeline=""
        aria-hidden="true"
      >
        {sections.map(({ name, ...section }, i) => (
          <TimelinePart key={name} isFirst={i === 0} tick="bg-white/30">
            <button type="button" className={clsx("cursor-pointer bg-forest-500", label)} onClick={() => goTo(section.target)} data-island-label={name}>
              {section.label}
            </button>
          </TimelinePart>
        ))}
        {/* The same row in other colours, cut off around the current label */}
        <div className={clsx("c-island_indicator pointer-events-none absolute inset-0 bg-white text-forest-500", row)} data-island-indicator="" aria-hidden="true">
          {sections.map((section, i) => (
            <TimelinePart key={section.name} isFirst={i === 0}>
              <span className={label}>{section.label}</span>
            </TimelinePart>
          ))}
        </div>
      </div>
      {/* The green playhead */}
      <div className="pointer-events-none absolute top-60/100 left-0 z-20 -translate-x-1/2 -translate-y-1/2" data-island-marker="" aria-hidden="true">
        <div className="relative h-22 w-px bg-slate">
          <svg className="absolute bottom-98/100 left-1/2 -translate-x-1/2" width="16" height="23" viewBox="0 0 16 23" fill="none">
            <path
              d="M14.085 0H1.86713C0.835941 0 0 0.835939 0 1.86712V12.69C0 13.6056 0.336409 14.4894 0.94529 15.1732L6.96726 21.9367C7.22651 22.2278 7.59781 22.3944 7.98767 22.3944C8.37832 22.3944 8.75029 22.2272 9.00958 21.935L15.011 15.1721C15.6173 14.4889 15.9522 13.607 15.9522 12.6935V1.86713C15.9522 0.835941 15.1162 0 14.085 0Z"
              fill="#00B72C"
            />
          </svg>
        </div>
      </div>
    </>
  );
}

/** A label, with three small lines before it */
const TimelinePart = ({ isFirst, tick, children }: { isFirst: boolean; tick?: string; children: ReactNode }) => (
  <>
    {!isFirst && (
      <span className="flex flex-1 items-center justify-evenly" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <span key={i} className={clsx("h-3.5 w-px", tick)} data-island-tick={tick ? "" : undefined} />
        ))}
      </span>
    )}
    {children}
  </>
);
