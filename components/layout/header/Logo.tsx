"use client";

import { LogoMark } from "@/components/icons/LogoMark";
import { useSite } from "@/components/cms/SiteProvider";

/** The mark and the name. Sized to the header. */
export const Logo = () => (
  <span className="flex items-center gap-2.5 text-ink-500 lg:gap-3">
    <LogoMark className="block w-auto max-lg:h-6 lg:h-7.5" />
    <span className="leading-none font-bold tracking-[-0.03em] max-lg:text-[1.2rem] lg:text-[1.5rem]">{useSite().name}</span>
  </span>
);
