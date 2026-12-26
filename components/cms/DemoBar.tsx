"use client";

import clsx from "clsx";
import { X } from "lucide-react";
import { useState } from "react";
import type { Switches } from "@/lib/cms/types";

/** Reminds whoever tries out the admin panel that nobody else sees these changes */
export function DemoBar({ isOffline, banner }: Switches) {
  const [isOpen, setOpen] = useState(true);
  if (!isOpen) return null;
  const leave = async () => {
    const { setDemoOn } = await import("@/lib/cms/workspace");
    setDemoOn(false);
    location.reload();
  };
  return (
    <aside
      aria-label="Demo"
      className={clsx(
        "fixed left-4 z-60 flex max-w-[calc(100vw-7rem)] items-center gap-3 rounded-[20px] bg-white py-2.5 pr-2.5 pl-4 text-[0.875rem] leading-snug text-ink-500 shadow-[0_8px_30px_rgba(6,25,26,0.3)] md:left-6",
        // The announcement stands in the corner below
        banner.isOn && banner.text && !isOffline ? "top-24" : "bottom-4 md:bottom-6",
      )}
    >
      <p>
        {isOffline ? "The site is switched off in your demo. " : "Your demo changes are on. "}Only you see this.{" "}
        <a href="/admin" className="font-semibold text-accent-deep underline">
          Open the panel
        </a>{" "}
        or{" "}
        <button type="button" onClick={() => void leave()} className="cursor-pointer font-semibold text-accent-deep underline">
          show the public site
        </button>
      </p>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-neutral-300"
      >
        <X className="size-4" aria-hidden="true" />
        <span className="sr-only">Close</span>
      </button>
    </aside>
  );
}
