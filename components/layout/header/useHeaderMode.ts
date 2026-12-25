"use client";

import { Flip } from "gsap/Flip";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { prefersReducedMotion, screenSize } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { pageChange } from "@/lib/page-change";
import { scrollState } from "@/lib/smooth-scroll";

gsap.registerPlugin(Flip);

/**
 * full: at the top of the page, everything is visible.
 * compact: scrolling down, the menu has shrunk into one round button and the header is out of view (see header.css).
 * expanded: further down the page, and brought back by scrolling up.
 */
export type HeaderMode = "full" | "compact" | "expanded";

const DURATION = 0.4;
const EASE = "back.out(0.7)";
const TOP = 80; // px from the top that count as "at the top"
const SCROLL_DOWN_TO_CLOSE = 20;
const SCROLL_UP_TO_OPEN = 50;

type Change = { instant?: boolean; focus?: boolean };

/** Shrinks the menu into a button while scrolling down and brings it back when scrolling up */
export function useHeaderMode() {
  const list = useRef<HTMLUListElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<HeaderMode>("full");
  const [isMoving, setMoving] = useState(false);
  const [isIconIn, setIconIn] = useState(false);
  /** For a moment after the menu opens, "Log in" slides under the pointer and must not catch the click */
  const [isLoginGuarded, setLoginGuarded] = useState(false);

  const current = useRef<HeaderMode>("full");
  const change = useRef<Change & { from: Flip.FlipState | null; hadFocus: boolean }>({ from: null, hadFocus: false });
  const isPointerInside = useRef(false);
  /** Lowest scroll position since the menu shrank, or highest since the pointer left it */
  const scrollMark = useRef(0);

  const goTo = useCallback((next: HeaderMode, { instant = false, focus = false }: Change = {}) => {
    if (current.current === next) return;
    const isInstant = instant || prefersReducedMotion();
    change.current = {
      instant: isInstant,
      focus,
      hadFocus: !!list.current?.contains(document.activeElement),
      from: next !== "compact" && !isInstant && list.current ? Flip.getState(list.current) : null,
    };
    if (current.current === "compact") setLoginGuarded(true);
    if (next === "compact") setLoginGuarded(false);
    current.current = next;
    scrollMark.current = scrollState.get().scroll;
    setMode(next);
    setMoving(next !== "compact");
    setIconIn(false);
  }, []);

  useEffect(() => {
    if (!isLoginGuarded) return;
    const timer = window.setTimeout(() => setLoginGuarded(false), DURATION * 1000);
    return () => window.clearTimeout(timer);
  }, [isLoginGuarded]);

  const fitToButton = useCallback((instant: boolean) => {
    if (!list.current || !toggle.current) return;
    gsap.killTweensOf(list.current);
    gsap.set(list.current, { clearProps: "all" });
    return Flip.fit(list.current, toggle.current, { duration: instant ? 0 : DURATION, ease: EASE, scale: false }) as gsap.core.Tween | null;
  }, []);

  // Runs right after React has switched the classes, while nothing has been painted yet
  const isFirst = useRef(true);
  useLayoutEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    const menu = list.current;
    if (!menu) return;
    const { instant = false, focus, hadFocus, from } = change.current;

    if (mode === "compact") {
      if (hadFocus) toggle.current?.focus();
      const tween = fitToButton(instant);
      const icon = instant ? void setIconIn(true) : gsap.delayedCall(0.15, () => setIconIn(true));
      return () => {
        tween?.kill();
        icon?.kill();
      };
    }

    gsap.set(menu, { clearProps: "all" });
    if (focus) menu.querySelector<HTMLElement>("li a")?.focus();
    const finish = () => {
      gsap.set(menu, { clearProps: "all" });
      setMoving(false);
    };
    if (!from) return finish();
    const tween = Flip.from(from, { duration: DURATION, ease: EASE, absolute: true, onComplete: finish });
    return () => void tween.kill();
  }, [mode, fitToButton]);

  useEffect(() => {
    const onScroll = (instant = false) => {
      if (pageChange.get()) return;
      const scroll = window.scrollY;
      if (scroll <= TOP) return goTo("full", { instant });
      if (current.current === "full") return goTo("compact", { instant });
      if (current.current === "compact") {
        scrollMark.current = Math.max(scrollMark.current, scroll);
        if (scrollMark.current - scroll >= SCROLL_UP_TO_OPEN) goTo("expanded");
      } else if (!isPointerInside.current) {
        scrollMark.current = Math.min(scrollMark.current, scroll);
        if (scroll - scrollMark.current >= SCROLL_DOWN_TO_CLOSE) goTo("compact");
      }
    };
    const stopScroll = scrollState.listen(() => onScroll());
    const stopResize = screenSize.listen(() => current.current === "compact" && fitToButton(true));
    const stopPageChange = pageChange.listen((change) => {
      if (!change) {
        onScroll(true);
        requestAnimationFrame(() => onScroll(true));
      } else if (!change.isAdjacent) goTo("full"); // a sliding page change keeps the header still
    });
    onScroll(true);
    return () => {
      stopScroll();
      stopResize();
      stopPageChange();
    };
  }, [goTo, fitToButton]);

  const expand = (options?: Change) => {
    if (current.current !== "compact") return;
    isPointerInside.current = true;
    goTo("expanded", options);
  };

  return {
    list,
    toggle,
    mode,
    isMoving,
    isIconIn,
    isLoginGuarded,
    expand,
    shrink: () => goTo("compact"),
    pointerProps: {
      // A finger never "leaves", so only a mouse can hold the header open
      onPointerEnter: (event: PointerEvent) => void (isPointerInside.current = event.pointerType === "mouse"),
      onPointerLeave: () => {
        isPointerInside.current = false;
        scrollMark.current = scrollState.get().scroll;
      },
    },
  };
}
