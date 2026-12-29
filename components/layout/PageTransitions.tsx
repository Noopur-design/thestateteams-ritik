"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { armSheet, canSlide, freezeParallax, markSafari, pinPage } from "@/lib/adjacent-transition";
import { prefersReducedMotion } from "@/lib/device";
import { nextFrame, wait } from "@/lib/maths";
import { inPlaceChange, pageChange } from "@/lib/page-change";
import { playEntrance, resetEntrance } from "@/lib/page-entrance";
import { smoothScroll } from "@/lib/smooth-scroll";
import { PageSkeleton } from "./PageSkeleton";

/** `adjacent` is the previous/next tab that was clicked, if the new page should slide out of it */
type Navigate = (href: string, adjacent?: HTMLElement | null) => void;

const FADE_MS = 200;
const MENU_CLOSE_MS = 400;
/** A page that takes longer than this shows its shape in grey first. Most pages are there at once, because their links load them ahead. */
const PATIENCE_MS = 150;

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
  /** The address of the page that is on its way, or "" */
  const target = useRef("");
  /** The same, once it takes long enough for a placeholder */
  const [waitingFor, setWaitingFor] = useState("");
  const hasSkeleton = useRef(false);
  /** Set while a previous/next slide is waiting for the new page */
  const slide = useRef<{ onPage: () => void; finished: Promise<unknown> } | null>(null);

  /** Shows the page again that was about to be left, when nothing comes in its place */
  const stay = useCallback(() => {
    if (!isLeaving.current && !target.current) return;
    hasSkeleton.current = isLeaving.current = false;
    target.current = "";
    setWaitingFor("");
    pageChange.set(null);
    container.current?.classList.remove("is-leaving");
    void smoothScroll.init();
  }, []);

  const push = useCallback(
    (href: string, pathname: string) => {
      target.current = pathname;
      window.setTimeout(() => {
        if (target.current !== pathname) return;
        container.current?.classList.add("is-leaving");
        hasSkeleton.current = true;
        setWaitingFor(pathname);
      }, PATIENCE_MS);
      router.push(href);
    },
    [router],
  );

  const navigate = useCallback<Navigate>(
    async (href, adjacent) => {
      // Not twice, but whoever sees only the placeholder may change their mind
      if (isLeaving.current && !hasSkeleton.current) return;
      const url = new URL(href, window.location.href);
      if (url.pathname === window.location.pathname) {
        stay();
        return router.push(href);
      }
      if (prefersReducedMotion()) {
        // Closes the menu and brings the header to the top
        pageChange.set({ to: url, isAdjacent: false });
        return push(href, url.pathname);
      }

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

      // Only shapes are on the screen, so there is nothing to fade
      if (hasSkeleton.current) return push(href, url.pathname);
      router.prefetch(href);
      if (document.documentElement.classList.contains("has-menu-open")) await wait(MENU_CLOSE_MS - FADE_MS);
      smoothScroll.stop();
      container.current?.classList.add("is-leaving");
      await wait(FADE_MS);
      push(href, url.pathname);
    },
    [router, push, stay],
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
    target.current = "";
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
    if (hasSkeleton.current) {
      hasSkeleton.current = false;
      // The shapes are there already, so the page takes their place at once
      setWaitingFor("");
      void smoothScroll.init();
      void playEntrance({ isInstant: true });
      return;
    }
    if (!prefersReducedMotion()) page?.classList.add("is-entering");
    void (async () => {
      await nextFrame();
      await nextFrame();
      page?.classList.remove("is-entering");
      void smoothScroll.init();
    })();
    void playEntrance();
  }, [pathname]);

  // The page change may come to nothing. After a lost connection, the browser brings the page back as it was left.
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => event.persisted && stay();
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [stay]);
  // Or the visitor goes back to the same page with another ?query
  useEffect(() => {
    const onBack = () => window.location.pathname === pathname && stay();
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, [pathname, stay]);

  return (
    <NavigateContext value={navigate}>
      {header}
      {waitingFor && <PageSkeleton pathname={waitingFor} />}
      <p className="sr-only" role="status">
        {waitingFor && "Loading the page"}
      </p>
      <div ref={container} data-router-container="" className="flex w-full flex-col">
        {children}
      </div>
    </NavigateContext>
  );
}
