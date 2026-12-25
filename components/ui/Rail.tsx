"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { prefersReducedMotion, screenSize } from "@/lib/device";
import { gsap } from "@/lib/gsap";

type RailProps = {
  children: ReactNode;
  /** Pixels moved per frame when nobody is dragging it */
  velocity?: number;
  /** 1 moves right, -1 moves left */
  direction?: 1 | -1;
  className?: string;
};

const MAX_FLING = 60;
const CLICK_DISTANCE = 6;

/** A row that scrolls by itself forever and can be dragged. After a drag it keeps going in that direction. */
export function Rail({ children, velocity: idleVelocity = 0.6, direction: startDirection = 1, className }: RailProps) {
  const root = useRef<HTMLDivElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const pattern = useRef<HTMLDivElement>(null);
  /** How many times the row is repeated to fill the screen */
  const [copies, setCopies] = useState(1);
  const [isDragging, setDragging] = useState(false);

  useEffect(() => {
    const [rail, track, row] = [root.current, container.current, pattern.current];
    if (!rail || !track || !row) return;

    let x: number | null = null;
    let direction: number = startDirection;
    let velocity = idleVelocity * direction;
    let isPaused = false;
    const drag = { pointer: null as number | null, lastX: 0, delta: 0, offset: 0, distance: 0, fling: 0 };

    const measure = () => {
      if (row.offsetWidth > 0) setCopies(Math.ceil(window.innerWidth / row.offsetWidth) + 1);
    };

    const update = () => {
      const width = row.offsetWidth;
      if (width <= 0) return;
      x ??= direction === 1 ? -width : 0;
      if (drag.pointer !== null) {
        velocity = drag.delta;
        drag.fling += (drag.delta - drag.fling) * 0.3;
        drag.delta = 0;
      } else {
        velocity += ((isPaused ? 0 : idleVelocity * direction) - velocity) * 0.05;
        if (isPaused) velocity = 0;
      }
      x += velocity;
      while (x <= -width) x += width;
      while (x >= 0) x -= width;
      track.style.transform = `translate3d(${x}px,0,0)`;
    };

    const release = () => {
      if (drag.pointer === null) return;
      if (rail.hasPointerCapture(drag.pointer)) rail.releasePointerCapture(drag.pointer);
      drag.pointer = null;
      setDragging(false);
    };
    const onDown = (event: PointerEvent) => {
      if (drag.pointer !== null || (event.pointerType === "mouse" && event.button !== 0)) return;
      Object.assign(drag, { pointer: event.pointerId, lastX: event.clientX, delta: 0, offset: 0, distance: 0, fling: 0 });
      setDragging(true);
      rail.setPointerCapture(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerId !== drag.pointer) return;
      const delta = event.clientX - drag.lastX;
      drag.lastX = event.clientX;
      drag.delta += delta;
      drag.offset += delta;
      drag.distance += Math.abs(delta);
    };
    const onUp = (event: PointerEvent) => {
      if (event.pointerId !== drag.pointer) return;
      if (drag.distance > CLICK_DISTANCE && drag.offset !== 0) direction = Math.sign(drag.offset);
      velocity = gsap.utils.clamp(-MAX_FLING, MAX_FLING, drag.fling);
      release();
    };
    // A drag should not open the link it started on
    const onClick = (event: MouseEvent) => {
      if (drag.distance <= CLICK_DISTANCE) return;
      event.preventDefault();
      event.stopPropagation();
    };
    const onDragStart = (event: Event) => event.preventDefault();
    const onEnter = () => (isPaused = prefersReducedMotion());
    const onLeave = () => (isPaused = false);

    const abort = new AbortController();
    const { signal } = abort;
    rail.addEventListener("pointerdown", onDown, { signal });
    rail.addEventListener("pointermove", onMove, { signal });
    rail.addEventListener("pointerup", onUp, { signal });
    rail.addEventListener("pointercancel", onUp, { signal });
    rail.addEventListener("dragstart", onDragStart, { signal });
    rail.addEventListener("click", onClick, { signal, capture: true });
    rail.addEventListener("pointerenter", onEnter, { signal });
    rail.addEventListener("pointerleave", onLeave, { signal });

    measure();
    const stopResize = screenSize.listen(measure);
    const observer = new IntersectionObserver(
      ([entry]) => {
        gsap.ticker.remove(update);
        if (entry.isIntersecting) gsap.ticker.add(update);
      },
      { rootMargin: "50px" },
    );
    observer.observe(rail);

    return () => {
      abort.abort();
      release();
      stopResize();
      observer.disconnect();
      gsap.ticker.remove(update);
    };
  }, [idleVelocity, startDirection]);

  return (
    <div ref={root} className={clsx("c-rail is-initialized is-draggable", isDragging && "is-dragging", className)}>
      <div ref={container} className="c-rail_container">
        {Array.from({ length: copies }, (_, i) => (
          <div key={i} ref={i === 0 ? pattern : undefined} className="c-rail_pattern" aria-hidden={i > 0 || undefined}>
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
