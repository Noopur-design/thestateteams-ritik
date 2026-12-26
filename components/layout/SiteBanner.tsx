"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { useSite } from "@/components/cms/SiteProvider";
import { Link } from "@/components/ui/Link";

/** A short announcement in the corner, from the admin panel. Visitors can close it. */
export function SiteBanner() {
  const { isOn, text, label, href } = useSite().switches.banner;
  const [closed, setClosed] = useState("");
  if (!isOn || !text || closed === text) return null;
  return (
    <aside
      aria-label="Announcement"
      className="fixed bottom-4 left-4 z-50 flex max-w-[calc(100vw-6.5rem)] items-center gap-3 rounded-[20px] bg-ink-500 py-3 pr-3 pl-5 ring-1 ring-white/15 ring-inset text-[0.9375rem] leading-snug text-white shadow-[0_8px_30px_rgba(6,25,26,0.3)] sm:max-w-md md:bottom-6 md:left-6"
    >
      <p>
        {text}{" "}
        {href && (
          <Link href={href} className="font-semibold text-accent underline">
            {label || "Read more"}
          </Link>
        )}
      </p>
      <button
        type="button"
        onClick={() => setClosed(text)}
        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/12"
      >
        <X className="size-4" aria-hidden="true" />
        <span className="sr-only">Close</span>
      </button>
    </aside>
  );
}
