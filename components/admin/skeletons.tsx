"use client";

import clsx from "clsx";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { LogoMark } from "@/components/icons/LogoMark";
import { Skeleton, SkeletonLines } from "@/components/ui/Skeleton";

/* What stands in the panel while something is still loading, in the same shapes and places */

/** When a placeholder was last seen, and how far it had appeared by then */
let last = { at: -Infinity, time: 0 };
const PATIENCE_MS = 200;

/** Appears after a moment. One that takes the place of another goes on where that one was, so that nothing fades in twice. */
function Waiting({ className, children }: { className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const appear = box.current?.getAnimations()[0];
    if (!appear) return;
    if (last.time > PATIENCE_MS && performance.now() - last.at < 100) appear.currentTime = last.time;
    return () => {
      last = { at: performance.now(), time: Number(appear.currentTime) };
    };
  }, []);
  return (
    <div ref={box} className={clsx("c-skeleton-late", className)}>
      <p className="sr-only" role="status">
        Loading
      </p>
      {children}
    </div>
  );
}

/** Rows of a list, for inside a <Panel> */
export const ListSkeleton = ({ rows = 3 }: { rows?: number }) => (
  <Waiting className="grid divide-y divide-ink-500/10">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
        <Skeleton className="size-11 shrink-0 rounded-full" />
        <SkeletonLines widths={["45%", "70%"]} className="grow text-[0.875rem]" />
        <Skeleton className="h-9 w-20 shrink-0 rounded-full" />
      </div>
    ))}
  </Waiting>
);

const box = "rounded-[20px] bg-white p-4 sm:p-6";
const row = "flex items-center gap-4 py-3 first:pt-0 last:pb-0";
const Screen = () => (
  <div className="mx-auto w-full max-w-[1200px] px-4 pt-6 pb-24 sm:px-6 md:px-8 md:pt-8">
    <Skeleton className="h-8 w-52 rounded-[8px]" />
    <SkeletonLines widths={["28em", "20em"]} className="mt-3 text-[0.9375rem]" />
    <div className="mt-6 grid gap-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={clsx(box, "grid gap-3")}>
            <Skeleton className="h-4 w-3/5 rounded-[4px]" />
            <Skeleton className="h-7 w-2/5 rounded-[6px]" />
          </div>
        ))}
      </div>
      <div className={box}>
        <Skeleton className="mb-5 h-5 w-40 rounded-[5px]" />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className={row}>
            <Skeleton className="h-14 w-8 shrink-0 rounded-[8px]" />
            <SkeletonLines widths={["40%", "65%"]} className="grow text-[0.9375rem]" />
            <Skeleton className="h-9 w-20 shrink-0 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

/** One screen, next to the menu */
export const ScreenSkeleton = () => (
  <div>
    <p className="sr-only" role="status">
      Loading
    </p>
    <Screen />
  </div>
);

/** The whole panel, see AdminShell.tsx */
const PanelSkeleton = () => (
  <Waiting className="flex min-h-dvh bg-neutral-300">
    <div className="fixed inset-y-0 left-0 w-[17rem] bg-ink-500 px-5 pt-5 max-md:hidden">
      <LogoMark className="h-6 w-auto text-accent" />
      <div className="mt-9 grid gap-6">
        {[60, 45, 70, 52, 64, 40, 58, 66].map((width, i) => (
          <Skeleton key={i} isDark className="h-4 rounded-[4px]" style={{ width: `${width}%` }} />
        ))}
      </div>
    </div>
    <div className="min-w-0 grow md:pl-[17rem]">
      <div className="flex min-h-16 items-center justify-between gap-3 px-4 shadow-[0_1px_0_rgba(13,46,48,0.1)] sm:px-6 md:px-8">
        <Skeleton className="size-10 rounded-full md:hidden" />
        <span className="ml-auto" />
        <Skeleton className="h-9 w-24 rounded-full" />
        <Skeleton className="h-9 w-32 rounded-full" />
      </div>
      <Screen />
    </div>
  </Waiting>
);

/** The page in front of the panel, see LoginFrame.tsx */
export const LoginSkeleton = () => (
  <Waiting className="grid min-h-dvh place-items-center bg-ink-500 px-4 py-10">
    <div className="w-full max-w-md">
      <LogoMark className="mb-6 h-8 w-auto text-accent" />
      <div className="grid gap-5 rounded-[24px] bg-white p-6 sm:p-8">
        <Skeleton className="h-7 w-3/5 rounded-[6px]" />
        <SkeletonLines widths={["95%", "70%"]} className="text-[0.9375rem]" />
        <Skeleton className="h-11 rounded-[12px]" />
        <Skeleton className="h-11 rounded-[12px]" />
        <Skeleton className="h-11 rounded-full" />
      </div>
    </div>
  </Waiting>
);

/** A quotation or invoice on its sheet, see PaperPrint.tsx */
const PaperSkeleton = () => (
  <Waiting className="min-h-dvh bg-neutral-300 px-4 py-10">
    <div className="mx-auto grid aspect-[210/297] max-w-[794px] content-start gap-10 bg-white p-[7%]">
      <div className="flex justify-between gap-8">
        <Skeleton className="h-10 w-40 rounded-[8px]" />
        <SkeletonLines widths={["100%", "70%", "85%"]} className="w-48 text-[0.875rem]" />
      </div>
      <SkeletonLines widths={["35%", "50%", "42%"]} className="text-[0.875rem]" />
      <SkeletonLines widths={["100%", "100%", "100%", "100%", "60%"]} className="text-[1.25rem]" />
    </div>
  </Waiting>
);

/** While the panel starts: its frame, or the sheet that is about to be printed */
export const Opening = () => (usePathname().endsWith("/print") ? <PaperSkeleton /> : <PanelSkeleton />);
