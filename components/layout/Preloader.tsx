"use client";

import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/icons/LogoMark";
import { useSite } from "@/components/cms/SiteProvider";
import { device } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { DISMISSED, isPreloaderSkipped, REVEAL } from "@/lib/page-entrance";

/** Goes away no matter what, also when an animation gets stuck */
const LONGEST = 3000;

/**
 * The intro: the mark drops in nose first, like a bomb, turns level when it lands, and the page opens.
 * It plays once in every browser tab. The script in app/layout.tsx skips it after that, and reduced motion skips it too.
 */
export function Preloader() {
  const { name } = useSite();
  const root = useRef<HTMLDivElement>(null);
  const [isDone, setDone] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let timeline: gsap.core.Timeline | undefined;
    let timer = 0;
    let isDismissed = false;
    const dismiss = () => {
      if (isDismissed) return;
      isDismissed = true;
      element.removeAttribute("data-preloader");
      window.clearTimeout(timer);
      setDone(true);
      document.dispatchEvent(new Event(DISMISSED));
    };

    if (isPreloaderSkipped() || device.get().isReducedMotion) {
      dismiss();
      return;
    }
    timer = window.setTimeout(dismiss, LONGEST);
    element.dataset.revealAt = String(performance.now());
    document.dispatchEvent(new Event(REVEAL));

    const [panel, mark, name] = [".c-preloader_panel", ".c-preloader_mark", ".c-preloader_name span"].map((part) => element.querySelector(part));
    timeline = gsap
      .timeline({ onComplete: dismiss })
      .set(mark, { visibility: "visible" })
      .fromTo(mark, { y: "-75vh", rotate: 90 }, { y: 0, duration: 0.5, ease: "power2.in" })
      .to(mark, { scaleX: 0.82, scaleY: 1.12, duration: 0.08, ease: "power1.out" })
      .to(mark, { rotate: 0, scaleX: 1, scaleY: 1, duration: 0.55, ease: "back.out(2.2)" })
      .fromTo(name, { y: 0, yPercent: 110 }, { yPercent: 0, duration: 0.4, ease: "power3.out" }, "<0.18")
      .to(panel, { yPercent: -100, duration: 0.6, ease: "power4.inOut" }, "+=0.25");

    return () => {
      timeline?.kill();
      window.clearTimeout(timer);
    };
  }, []);

  if (isDone) return null;
  return (
    <div ref={root} className="c-preloader" data-preloader="" data-lenis-prevent="true" role="presentation">
      <div className="c-preloader_panel">
        <LogoMark className="c-preloader_mark" />
        <p className="c-preloader_name">
          <span>{name}</span>
        </p>
      </div>
    </div>
  );
}
