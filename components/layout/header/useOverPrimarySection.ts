"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type RefObject } from "react";
import { screenSize } from "@/lib/device";
import { pageChange } from "@/lib/page-change";

/** True while the header is over a section marked with data-header-theme="primary", where its button turns purple */
export function useOverPrimarySection(header: RefObject<HTMLElement | null>) {
  const pathname = usePathname();
  const [isOver, setOver] = useState(false);

  useEffect(() => {
    let observer: IntersectionObserver | undefined;
    const observe = () => {
      if (pageChange.get()?.isAdjacent) return;
      observer?.disconnect();
      setOver(false);
      const sections = document.querySelectorAll('[data-header-theme="primary"]');
      if (!sections.length) return;
      const height = Math.max(1, Math.round(header.current?.getBoundingClientRect().height || 80));
      const under = new Set<Element>();
      observer = new IntersectionObserver(
        (entries) => {
          for (const { target, isIntersecting } of entries) {
            if (isIntersecting && target.isConnected) under.add(target);
            else under.delete(target);
          }
          setOver(under.size > 0);
        },
        { rootMargin: `0px 0px ${-Math.max(0, window.innerHeight - height)}px 0px` },
      );
      for (const section of sections) observer.observe(section);
    };
    const frame = requestAnimationFrame(observe);
    const stopResize = screenSize.listen(observe);
    const stopPageChange = pageChange.listen((change) => !change && observe());
    return () => {
      cancelAnimationFrame(frame);
      stopResize();
      stopPageChange();
      observer?.disconnect();
    };
  }, [pathname, header]);

  return isOver;
}
