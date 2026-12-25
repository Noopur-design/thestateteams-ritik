"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Media } from "@/components/ui/Media";
import { useBehaviour } from "@/hooks/useBehaviour";
import { isBelow } from "@/lib/breakpoints";
import { device } from "@/lib/device";
import type { ImageData } from "@/lib/types";
import { Folder, type Peek } from "./Folder";

const SPEEDS = [0.08, -0.06, 0.12, -0.04];

type MediaHubStageProps = {
  /** 16 pictures, column by column */
  photos: ImageData[];
  className?: string;
  /** The text on the tile, below the folder */
  children: ReactNode;
};

/** Photos in columns above a tile with a folder. The behaviour moves them into the folder, and this decides which ones look out of it. */
export function MediaHubStage({ photos, className, children }: MediaHubStageProps) {
  const root = useBehaviour(() => import("./Packing.behaviour"), { rootMargin: "100%" });
  const [isClosed, setClosed] = useState(false);
  const [peek, setPeek] = useState<Peek | null>(null);
  const [pictures, setPictures] = useState(() => ({ a: row(photos, 0), b: row(photos, 1) }));
  const nextPeek = useRef<Peek>("a");

  const showPeek = (name: Peek) => {
    setPictures((current) => ({ ...current, [name]: shuffle(photos).slice(0, 4) }));
    setPeek(name);
  };

  useEffect(() => {
    const element = root.current;
    const onPacked = (event: Event) => {
      const { detail: isNowClosed } = event as CustomEvent<boolean>;
      setClosed(isNowClosed);
      if (!isNowClosed) setPeek(null);
      // There is no mouse on small screens, so there the photos always look out
      else if (isBelow("md")) showPeek("a");
    };
    element?.addEventListener("packed", onPacked);
    return () => element?.removeEventListener("packed", onPacked);
  }, []);

  const onEnter = () => {
    const { isTouchScreen, isReducedMotion } = device.get();
    if (!isClosed || isTouchScreen || isBelow("md")) return;
    if (isReducedMotion) return setPeek("a");
    showPeek(nextPeek.current);
    nextPeek.current = nextPeek.current === "a" ? "b" : "a";
  };

  const onLeave = () => {
    if (!isBelow("md")) setPeek(null);
  };

  const columns = [0, 4, 8, 12].map((start) => photos.slice(start, start + 4));
  const mobileColumns = [row(photos, 0), row(photos, 1), [photos[6], photos[10], photos[14], photos[3]]];

  return (
    <div ref={root} className={clsx("c-media-hub", className, isClosed && "is-closed", peek && `is-peek is-peek-${peek}`)}>
      <div className="c-media-hub_grid-mobile-bleed md:hidden" data-grid-mobile="" aria-hidden="true">
        <div className="c-media-hub_grid-mobile">
          {mobileColumns.map((column, index) => (
            <div key={index} className="flex flex-col gap-2.5" data-column="">
              <Photos images={column} sizes="(max-width: 999px) 48vw, 1px" />
            </div>
          ))}
        </div>
      </div>

      <div className="c-media-hub_grid hidden grid-cols-4 gap-gutter md:grid" data-grid="">
        {columns.map((column, index) => (
          <div key={index} className="flex flex-col gap-gutter" data-scroll="" data-scroll-speed={SPEEDS[index]} data-column={index}>
            <Photos images={column} sizes="(min-width: 1000px) 25vw, 1px" />
          </div>
        ))}
      </div>

      <div
        className="c-media-hub_tile group relative mx-auto w-full max-w-[28rem] rounded-[35px] p-fluid-md md:max-w-[30rem] md:rounded-lg 3xl:max-w-[38rem]"
        data-tile=""
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
      >
        <div className="c-media-hub_tile-bg pointer-events-none absolute inset-0 -z-1 rounded-[inherit] bg-neutral-500" aria-hidden="true" />
        <div className="relative flex flex-col gap-fluid-lg pb-fluid-md">
          <p className="text-lg text-forest-500">Your Clips</p>
          <Folder pictures={pictures} />
        </div>
        {children}
      </div>
    </div>
  );
}

const Photos = ({ images, sizes }: { images: ImageData[]; sizes: string }) =>
  images.map((image) => (
    <div key={image.src} className="c-media-hub_item overflow-hidden rounded-md" data-pack="">
      <Media image={image} fit="natural" sizes={sizes} />
    </div>
  ));

/** The photos at the same height in each of the four columns */
const row = (photos: ImageData[], index: number) => photos.filter((_, i) => i % 4 === index);

function shuffle<T>(items: T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
