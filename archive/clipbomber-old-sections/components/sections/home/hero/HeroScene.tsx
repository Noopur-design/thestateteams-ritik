"use client";

import type { ReactNode } from "react";
import { Rive } from "@/components/ui/Rive";
import { useBehaviour } from "@/hooks/useBehaviour";

type HeroSceneProps = {
  /** Which of the hero animations */
  scene: 1 | 2 | 3 | 4;
  /** What lies under the animation. It can react to data-active-captions and data-blurred on the group/scene. */
  children: ReactNode;
  /** What the pictures react to, besides the mouse pointer: the language chosen in the animation, or its blur effect */
  follows?: "captions" | "blur";
};

/** One interactive animation in the hero carousel, on top of a picture or video */
export function HeroScene({ scene, children, follows }: HeroSceneProps) {
  const ref = useBehaviour(() => import("./HeroScene.behaviour"), { when: "idle" });
  return (
    <div
      ref={ref}
      data-hero-scene={scene}
      data-follows={follows}
      data-active-captions="0"
      className="group/scene absolute inset-0 data-[cursor-state=grab]:cursor-grab data-[cursor-state=grabbing]:cursor-grabbing data-[cursor-state=pointer]:cursor-pointer group-data-[slot=next]/slide:pointer-events-none group-data-[slot=prev]/slide:pointer-events-none"
    >
      <div className="absolute inset-0 overflow-hidden">{children}</div>
      <Rive
        scene="hero"
        artboard={`hero-${scene}`}
        stateMachine={`hero-${scene}`}
        artboardMobile={`mobile_hero-${scene}`}
        stateMachineMobile={`mobile_hero-${scene}`}
        loadWhen="idle"
        className="absolute inset-0 size-full"
      />
    </div>
  );
}
