"use client";

import { usePathname } from "next/navigation";
import { useIsShown, useLinks, useSite, useText } from "@/components/cms/SiteProvider";
import { LogoMark } from "@/components/icons/LogoMark";
import { Button } from "@/components/ui/Button";
import { withCaption } from "@/components/ui/withCaption";

/** The last call to action. The contact page does not need it, and the pricing page does not link to itself. */
export function FooterCall() {
  const pathname = usePathname();
  const { description } = useSite();
  const { getStarted, viewPricing } = useLinks();
  const text = useText();
  const isShown = useIsShown();
  if (pathname === "/get-in-touch" || !isShown("all.call")) return null;
  return (
    <div className="mb-fluid-md grid items-center gap-x-fluid-xl border-b border-white/15 pb-fluid-md sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="flex flex-col items-start gap-fluid-xs">
        <h2 className="heading-title max-w-[15ch] text-balance">{withCaption(text("footer.call.title"))}</h2>
        <p className="heading-xs max-w-[34ch] text-pretty text-ink-200 max-sm:hidden">{description}</p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <Button href={getStarted.href} variant="accent">
            {getStarted.label}
          </Button>
          {pathname !== viewPricing.href && (
            <Button href={viewPricing.href} variant="white">
              {viewPricing.label}
            </Button>
          )}
        </div>
      </div>
      <LogoMark className="w-[clamp(11rem,21vw,24rem)] text-accent max-sm:hidden" />
    </div>
  );
}
