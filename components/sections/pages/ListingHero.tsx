"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { startForFree } from "@/content/links";
import { useBehaviour } from "@/hooks/useBehaviour";

/** Top of /products and /solutions */
export function ListingHero({ name, children }: { name: string; /** The title, with the last words in <Underlined> */ children: ReactNode }) {
  const ref = useBehaviour(() => import("./ListingHero.behaviour"), { when: "immediate" });
  return (
    <div ref={ref} className="c-hero-listing is-split-lines-host">
      <header className="flex flex-col items-center justify-center gap-fluid-sm py-safe-header text-center md:min-h-[calc(100svh-60px)]">
        <p className="enter-pop text-md-medium tracking-[-0.02em] text-forest-300">{name}</p>
        <h1 className="heading-xl max-w-[20ch] text-pretty text-forest-500" data-split-lines="">
          {children}
        </h1>
        <span className="enter-pop mt-fluid-sm inline-flex">
          <Button href={startForFree.href}>
            <span>{startForFree.label}</span>
          </Button>
        </span>
      </header>
    </div>
  );
}

/** Words with a hand-drawn line below them */
export const Underlined = ({ children }: { children: ReactNode }) => (
  <strong className="relative font-[inherit] whitespace-nowrap">
    {children}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      src="/images/underline-scribble.svg"
      alt=""
      className="pointer-events-none absolute top-[90%] left-[-10px] aspect-[502/19] h-auto w-[calc(100%+20px)] max-w-none"
      data-hero-underline=""
    />
  </strong>
);
