"use client";

import { X } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Panel, TextInput, Toggle } from "@/components/admin/ui";
import type { Switches } from "@/lib/cms/types";
import { CheckedInput } from "./CheckedInput";
import { checkLink } from "./checks";
import { NotPublishedYet } from "./NotPublishedYet";
import { useSwitches } from "./useSwitches";

type Banner = Switches["banner"];
const NOTE = "Changed the announcement";

/** A short message in the corner of every page */
export function AnnouncementPanel() {
  const { toast } = useAdmin();
  const { draft, live, switchNow, write } = useSwitches();
  const { banner } = draft;
  const isOn = live.banner.isOn;
  const edit = (patch: Partial<Banner>) => write({ banner: { ...banner, ...patch } }, NOTE);
  const areWordsNew = isOn && (["text", "label", "href"] as const).some((key) => banner[key] !== live.banner[key]);

  const problem = !banner.text.trim() ? "Write the text of the announcement first." : checkLink(banner.href) && "Correct the address of the link first.";
  const publish = (next: Banner, note: string, message: string) => (problem ? toast(problem, "bad") : switchNow({ banner: next }, note, message));

  return (
    <Panel title="Announcement" text="A short message in the corner of every page, for example about a holiday. Visitors can close it.">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="grid content-start gap-4">
          <Toggle
            label="Show the announcement"
            checked={isOn}
            onChange={(next) =>
              next
                ? publish({ ...banner, isOn: true }, "Announcement switched on", "The announcement is on the website.")
                : switchNow({ banner: { ...live.banner, isOn: false } }, "Announcement switched off", "The announcement is off.", {
                    banner: { ...banner, isOn: false },
                  })
            }
          />
          <TextInput label="Text" placeholder="We are closed on 26 January." maxLength={160} value={banner.text} onChange={(text) => edit({ text })} />
          <TextInput
            label="Name of the link"
            hint="Leave it empty for “Read more”."
            maxLength={40}
            value={banner.label}
            onChange={(label) => edit({ label })}
          />
          <CheckedInput
            label="Address of the link"
            hint="For example /pricing. Without an address there is no link."
            inputMode="url"
            autoCapitalize="none"
            check={checkLink}
            value={banner.href}
            onChange={(href) => edit({ href })}
          />
          {areWordsNew && (
            <NotPublishedYet
              text="Visitors still see the announcement from before."
              onPublish={() => publish({ ...banner, isOn: true }, "New words for the announcement", "The new announcement is published.")}
            />
          )}
        </div>
        <BannerPreview {...banner} />
      </div>
    </Panel>
  );
}

/** The same as components/layout/SiteBanner.tsx, in the corner of an empty page */
const BannerPreview = ({ text, label, href }: Banner) => (
  <div className="flex min-h-56 items-end rounded-[16px] bg-neutral-300 p-4">
    {text.trim() ? (
      <div
        inert
        className="flex max-w-md items-center gap-3 rounded-[20px] bg-ink-500 py-3 pr-3 pl-5 text-[0.9375rem] leading-snug text-white shadow-[0_8px_30px_rgba(6,25,26,0.3)]"
      >
        <p className="min-w-0 break-words">
          {text} {href && <span className="font-semibold text-accent underline">{label || "Read more"}</span>}
        </p>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/12">
          <X className="size-4" aria-hidden="true" />
        </span>
      </div>
    ) : (
      <p className="m-auto max-w-[32ch] text-center text-[0.9375rem] leading-normal text-pretty text-ink-300">Your announcement shows here as you write it.</p>
    )}
  </div>
);
