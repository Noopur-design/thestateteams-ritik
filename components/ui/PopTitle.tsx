"use client";

import clsx from "clsx";
import type { CSSProperties, ReactNode } from "react";
import { useBehaviour } from "@/hooks/useBehaviour";
import { Rive } from "./Rive";

/**
 * A large title. Once it is on screen the words slide apart and small animations pop up between them.
 *
 *   <PopTitle>
 *     <h2 className="heading-3xl">
 *       <Words>One</Words> <Pop><InlineAnimation name="timer" /></Pop> <Words>home</Words>
 *     </h2>
 *   </PopTitle>
 */
export function PopTitle({ delay, children }: { /** Seconds to wait before it opens */ delay?: number; children: ReactNode }) {
  const ref = useBehaviour(() => import("./PopTitle.behaviour"));
  return (
    <div ref={ref} className="c-rive-title" data-pop="true" data-pop-delay={delay}>
      {children}
    </div>
  );
}

/** Lets each word of the title move by itself */
export const Words = ({ children }: { children: string }) =>
  children.split(" ").map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span data-word="">{word}</span>
    </span>
  ));

/** The spot between two words where something pops up */
export const Pop = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span data-rive-pop="" className={clsx("inline-flex", className)}>
    <span data-rive-pop-scale="">{children}</span>
  </span>
);

const animations = {
  timer: { ratio: 83 / 67, className: "mx-[-0.05em] max-md:[--inline-rive-h:1.36cap]!" },
  bars: { ratio: 81.5 / 67, className: "mr-[-0.05em] ml-[-0.16em] max-md:[--inline-rive-h:1.36cap]!" },
  "like-comment": { ratio: 78 / 67, className: "mx-[-0.05em] max-md:[--inline-rive-h:1.6cap]!" },
};

/** A small animation the size of a letter. The timer runs along with the scroll position. */
export function InlineAnimation({ name }: { name: keyof typeof animations }) {
  const { ratio, className } = animations[name];
  const ref = useBehaviour(() => import("./InlineAnimation.behaviour"), { when: "idle" });
  const scroll = name === "timer" && {
    "data-scroll": "true",
    "data-scroll-event-progress": "inlineTextTimerProgress",
    "data-scroll-offset": "0%,20%",
  };
  return (
    <span
      ref={ref}
      className={clsx("c-rive-inline-text relative z-3 inline-block", className)}
      style={{ "--inline-rive-ratio": ratio } as CSSProperties}
      aria-hidden="true"
      {...scroll}
    >
      <Rive
        as="span"
        scene="inline-text"
        artboard={`inline-text_${name}`}
        stateMachine={`inline-text_${name}`}
        loadWhen="idle"
        alignment="center"
        className="size-full"
      />
    </span>
  );
}
