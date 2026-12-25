"use client";

import { useEffect, useState } from "react";

/** Turns true two frames after `isOn` does, so CSS transitions start from the "off" look */
export function useTwoFrames(isOn: boolean) {
  const [isReady, setReady] = useState(false);
  useEffect(() => {
    if (!isOn) return setReady(false);
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setReady(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [isOn]);
  return isOn && isReady;
}
