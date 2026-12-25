"use client";

import { useEffect, useRef, useState } from "react";
import { Rive } from "@/components/ui/Rive";
import { device } from "@/lib/device";
import { DISMISSED, isPreloaderSkipped, REVEAL } from "@/lib/page-entrance";
import { getRive, type RiveInstance } from "@/lib/rive";

const LOAD_TIMEOUT = 4000;
const REVEAL_TIME = 3250;

/** The animated logo intro. It plays once per browser tab; the script in app/layout.tsx skips it after that. */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [isDone, setDone] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const abort = new AbortController();
    const { signal } = abort;
    const timers: number[] = [];
    const after = (ms: number, callback: () => void) => timers.push(window.setTimeout(() => !signal.aborted && callback(), ms));

    const dismiss = () => {
      if (signal.aborted) return;
      abort.abort();
      delete element.dataset.preloader;
      setDone(true);
      document.dispatchEvent(new Event(DISMISSED));
    };
    if (isPreloaderSkipped() || device.get().isReducedMotion) return dismiss();

    let rive: RiveInstance | null = null;
    const syncOrientation = () => {
      const { isPortrait, isReducedMotion } = device.get();
      if (isReducedMotion) return dismiss();
      element.dataset.orientation = isPortrait ? "portrait" : "landscape";
      const input = rive?.viewModelInstance?.boolean("aspectRatioVertical");
      if (input && input.value !== isPortrait) input.value = isPortrait;
    };
    syncOrientation();
    const stopDevice = device.listen(syncOrientation);

    const play = (scene: RiveInstance) => {
      rive = scene;
      const player = getRive(element);
      const markPlaying = () => after(150, () => element.classList.add("is-playing"));
      if (scene.isPlaying) markPlaying();
      else {
        const onPlay = () => {
          scene.off("play" as never, onPlay);
          markPlaying();
        };
        scene.on("play" as never, onPlay);
        scene.play("preloader");
      }
      if (player && scene.artboardWidth && scene.artboardHeight) {
        const ratio = `${scene.artboardWidth} / ${scene.artboardHeight}`;
        player.el.style.aspectRatio = ratio;
        if (player.canvas) player.canvas.style.aspectRatio = ratio;
      }
      syncOrientation();

      // Tell the scene to open up, and the page that it can get ready
      const siteLoaded = scene.viewModelInstance?.boolean("siteLoaded");
      if (siteLoaded) siteLoaded.value = true;
      element.classList.add("is-revealing");
      element.dataset.revealAt = String(performance.now());
      document.dispatchEvent(new Event(REVEAL));

      after(REVEAL_TIME, dismiss);
      const onAdvance = () => {
        const states = scene.animator?.stateMachines.flatMap((machine) => machine.statesChanged) ?? [];
        if (states.some((state) => String(state).toLowerCase().includes("loaded"))) dismiss();
      };
      scene.on("advance" as never, onAdvance);
      signal.addEventListener("abort", () => scene.off("advance" as never, onAdvance));
    };

    after(LOAD_TIMEOUT, () => !rive && dismiss());
    getRive(element)?.ready.then((scene) => !signal.aborted && play(scene), dismiss);

    return () => {
      abort.abort();
      stopDevice();
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, []);

  if (isDone) return null;
  return (
    <div ref={root} className="c-preloader" data-preloader="" data-orientation="landscape" data-lenis-prevent="true">
      <div className="c-preloader_placeholder" aria-hidden="true" />
      <div className="c-preloader_stage">
        <Rive scene="preloader" artboard="preloader" stateMachine="preloader" loadWhen="immediate" renderer="canvas-lite" fit="fill" className="c-preloader_rive" />
      </div>
    </div>
  );
}
