"use client";

import type { ViewModelInstance } from "@rive-app/webgl2";
import { useEffect, useState, type RefObject } from "react";
import { onceInView } from "@/lib/in-view";
import { getRive } from "@/lib/rive";

/** The values a <Rive> scene shares with the page (its "view model"), once it has loaded. `container` is the scene or an element around it. */
export function useRiveModel(container: RefObject<Element | null>) {
  const [model, setModel] = useState<ViewModelInstance | null>(null);
  useEffect(() => getRive(container.current)?.onReady((rive) => setModel(rive.viewModelInstance)), [container]);
  return model;
}

/** Starts the opening animation of a scene the first time `stage` reaches the upper part of the screen */
export function useRiveReveal(model: ViewModelInstance | null, stage: RefObject<Element | null>) {
  const [isRevealed, setRevealed] = useState(false);

  useEffect(() => {
    if (stage.current) return onceInView(stage.current, () => setRevealed(true), { rootMargin: "0px 0px -60% 0px" });
  }, [stage]);

  useEffect(() => {
    const reveal = model?.boolean("revealRive");
    if (reveal && isRevealed) reveal.value = true;
  }, [model, isRevealed]);
}
