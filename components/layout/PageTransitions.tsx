"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useLayoutEffect, useRef, type ReactNode } from "react";
import { armSheet, canSlide, freezeParallax, markSafari, pinPage } from "@/lib/adjacent-transition";
import { prefersReducedMotion } from "@/lib/device";
import { nextFrame, wait } from "@/lib/maths";
import { inPlaceChange, pageChange } from "@/lib/page-change";
import { playEntrance, resetEntrance } from "@/lib/page-entrance";
import { smoothScroll } from "@/lib/smooth-scroll";

/** `adjacent` is the previous/next tab that was clicked, if the new page should slide out of it */
type Navigate = (href: string, adjacent?: HTMLElement | null) => void;

const FADE_MS = 200;
const MENU_CLOSE_MS = 400;

const NavigateContext = createContext<Navigate>((href) => window.location.assign(href));

/** Goes to another page of this site with the page transition */
export const useNavigate = () => useContext(NavigateContext);

/** Fades between pages, starts smooth scrolling and plays each page's entrance */
export function PageTransitions({ header, children }: { header: ReactNode; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const container = useRef<HTMLDivElement>(null);
  const isFirstPage = useRef(true);
  const isLeaving = useRef(false);
  /** Set while a previous/next slide is waiting for the new page */
  const slide = useRef<{ onPage: () => void; finished: Promise<unknown> } | null>(null);

  const navigate = useCallback<Navigate>(
    async (href, adjacent) => {
      if (isLeaving.current) return;
      const url = new URL(href, window.location.href);
      if (url.pathname === window.location.pathname || prefersReducedMotion()) return router.push(href);

      isLeaving.current = true;
      const isAdjacent = !!adjacent && canSlide();
      pageChange.set({ to: url, isAdjacent });
      if (adjacent && isAdjacent) {
        freezeParallax();
        smoothScroll.destroy();
        armSheet(adjacent);
        pinPage();
        const transition = document.startViewTransition(
          () =>
            new Promise<void>((resolve) => {
              slide.current = { onPage: resolve, finished: transition.finished.catch(() => undefined) };
              router.push(href);
            }),
        );
        return;
      }

      router.prefetch(href);
      if (document.documentElement.classList.contains("has-menu-open")) await wait(MENU_CLOSE_MS - FADE_MS);
      smoothScroll.stop();
      container.current?.classList.add("is-leaving");
      await wait(FADE_MS);
      router.push(href);
    },
    [router],
  );

  // Runs once per page, right after its content is in place and before it is painted
  useLayoutEffect(() => {
    const root = document.documentElement;
    const page = container.current;
    if (isFirstPage.current) {
      isFirstPage.current = false;
      markSafari();
      void smoothScroll.init();
      void playEntrance();
      return;
    }
    if (inPlaceChange.path === pathname) {
      inPlaceChange.path = "";
      return;
    }

    isLeaving.current = false;
    const sliding = slide.current;
    slide.current = null;
    resetEntrance();
    page?.classList.remove("is-leaving");

    if (sliding) {
      window.scrollTo({ top: 0, behavior: "instant" });
      root.classList.add("is-adjacent-enter");
      sliding.onPage();
      void sliding.finished.then(() => {
        root.classList.remove("is-adjacent-navigating");
        pageChange.set(null);
        void smoothScroll.init();
      });
      void playEntrance({ after: sliding.finished });
      return;
    }

    root.classList.remove("is-adjacent-enter", "is-adjacent-navigating");
    window.scrollTo({ top: 0, behavior: "instant" });
    pageChange.set(null);
    if (!prefersReducedMotion()) page?.classList.add("is-entering");
    void (async () => {
      await nextFrame();
      await nextFrame();
      page?.classList.remove("is-entering");
      void smoothScroll.init();
    })();
    void playEntrance();
  }, [pathname]);

  return (
    <NavigateContext value={navigate}>
      {header}
      <div ref={container} data-router-container="" className="flex w-full flex-col">
        {children}
      </div>
    </NavigateContext>
  );
}
