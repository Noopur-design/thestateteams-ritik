"use client";

import { useEffect, useRef } from "react";
import type { BehaviourClass } from "@/lib/behaviour";
import { scheduleLoad, type LoadWhen } from "@/lib/load-when";

type Options = {
  when?: LoadWhen;
  /** How far off screen the element may be when "visible" starts loading it */
  rootMargin?: string;
};

/**
 * Attaches a behaviour to an element, downloading its code only when it is needed.
 *
 *   const ref = useBehaviour(() => import("./Rail.behaviour"));
 *   return <div ref={ref}>…</div>;
 */
export function useBehaviour<T extends HTMLElement = HTMLDivElement>(
  load: () => Promise<{ default: BehaviourClass<NoInfer<T>> }>,
  { when = "visible", rootMargin = "200px" }: Options = {},
) {
  const ref = useRef<T>(null);
  const loader = useRef(load);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let behaviour: InstanceType<BehaviourClass> | undefined;
    let cancelled = false;
    const cancel = scheduleLoad(
      when,
      () => {
        loader
          .current()
          .then(({ default: Class }) => {
            if (cancelled) return;
            behaviour = new Class(element);
            behaviour.mount();
          })
          .catch(console.error);
      },
      { element, rootMargin },
    );
    return () => {
      cancelled = true;
      cancel();
      behaviour?.unmount();
    };
  }, [when, rootMargin]);

  return ref;
}
