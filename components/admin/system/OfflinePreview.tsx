"use client";

import { useMemo, useState } from "react";
import { LogoMark } from "@/components/icons/LogoMark";
import { Tabs } from "@/components/admin/ui";
import { withCaption } from "@/components/ui/withCaption";
import { linksOf } from "@/lib/cms/links";
import type { SiteDoc } from "@/lib/cms/types";
import { Screen } from "./Screen";

type Device = "phone" | "computer";
const devices: Record<Device, { width: number; height: number; className: string }> = {
  phone: { width: 390, height: 720, className: "max-w-64" },
  computer: { width: 1280, height: 800, className: "" },
};

/** How visitors see the page with the message, on a phone and on a computer */
export function OfflinePreview({ site }: { site: SiteDoc }) {
  const [device, setDevice] = useState<Device>("phone");
  const { className, ...size } = devices[device];
  return (
    <div className="grid content-start justify-items-center gap-4 rounded-[16px] bg-neutral-300 p-4">
      <Tabs
        label="Preview on"
        items={[
          { value: "phone", label: "Phone" },
          { value: "computer", label: "Computer" },
        ]}
        value={device}
        onChange={setDevice}
      />
      <div className={`w-full ${className}`}>
        <Screen key={device} {...size} label="Preview of the page that visitors see while the website is off">
          <OfflineContent site={site} />
        </Screen>
      </div>
    </div>
  );
}

/** The same as components/cms/OfflinePage.tsx, but with the words that are being written */
function OfflineContent({ site }: { site: SiteDoc }) {
  const { whatsappLink, phoneLink } = useMemo(() => linksOf(site), [site]);
  const button = "inline-flex min-h-13 items-center rounded-full px-7 text-[1.0625rem] font-medium";
  return (
    <div inert className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-ink-500 px-6 py-16 text-center text-white">
      <LogoMark className="w-28 text-accent" />
      <p className="heading-title text-balance">{withCaption(site.switches.offlineTitle)}</p>
      <p className="heading-xs max-w-[42ch] text-pretty text-ink-200">{site.switches.offlineText}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        {whatsappLink() && <span className={`${button} bg-accent text-ink-500`}>WhatsApp</span>}
        {phoneLink && <span className={`${button} bg-white text-ink-500`}>Call {site.contact.phone}</span>}
      </div>
      <p className="mt-8 text-[0.9375rem] text-ink-200">{site.name}</p>
    </div>
  );
}
