"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

const EMPTY = "<!doctype html><html><head></head><body></body></html>";

/** A small screen with real measures: what is inside gets the sizes it has on such a device, and is then scaled down */
export function Screen({ width, height, label, children }: { width: number; height: number; label: string; children: ReactNode }) {
  const [body, setBody] = useState<HTMLElement | null>(null);
  const [scale, setScale] = useState(0);
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!holder.current) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width));
    observer.observe(holder.current);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div ref={holder} className="relative w-full overflow-hidden rounded-[20px] bg-ink-500" style={{ aspectRatio: `${width} / ${height}` }}>
      <iframe
        title={label}
        srcDoc={EMPTY}
        tabIndex={-1}
        scrolling="no"
        className="pointer-events-none absolute top-0 left-0 origin-top-left"
        style={{ width, height, transform: `scale(${scale})` }}
        onLoad={({ currentTarget }) => {
          const page = currentTarget.contentDocument;
          if (!page) return;
          page.documentElement.className = document.documentElement.className;
          page.documentElement.style.scrollbarGutter = "auto";
          for (const sheet of document.querySelectorAll("link[rel=stylesheet], style")) page.head.append(sheet.cloneNode(true));
          setBody(page.body);
        }}
      />
      {body && createPortal(children, body)}
    </div>
  );
}
