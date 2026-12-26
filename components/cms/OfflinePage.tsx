"use client";

import { LogoMark } from "@/components/icons/LogoMark";
import { withCaption } from "@/components/ui/withCaption";
import { useLinks, useSite } from "./SiteProvider";

/** All that visitors see while the kill switch is on */
export function OfflinePage() {
  const { name, contact, switches } = useSite();
  const { whatsappLink, phoneLink } = useLinks();
  const button = "inline-flex min-h-13 items-center rounded-full px-7 text-[1.0625rem] font-medium";
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-ink-500 px-6 py-16 text-center text-white">
      <LogoMark className="w-28 text-accent" />
      <h1 className="heading-title text-balance">{withCaption(switches.offlineTitle)}</h1>
      <p className="heading-xs max-w-[42ch] text-pretty text-ink-200">{switches.offlineText}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        {whatsappLink() && (
          <a href={whatsappLink()} className={`${button} bg-accent text-ink-500`}>
            WhatsApp
          </a>
        )}
        {phoneLink && (
          <a href={phoneLink} className={`${button} bg-white text-ink-500`}>
            Call {contact.phone}
          </a>
        )}
      </div>
      <p className="mt-8 text-[0.9375rem] text-ink-200">{name}</p>
    </main>
  );
}
