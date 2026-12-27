"use client";

import clsx from "clsx";
import { Power } from "lucide-react";
import { useMemo } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { useIsOwnServer } from "@/components/admin/hosting";
import { Btn, BtnLink, Page, Panel, TextArea, TextInput, Toggle } from "@/components/admin/ui";
import { withChanges } from "@/lib/cms/defaults";
import type { Switches } from "@/lib/cms/types";
import { AnnouncementPanel } from "./AnnouncementPanel";
import { NotPublishedYet } from "./NotPublishedYet";
import { OfflinePreview } from "./OfflinePreview";
import { useCanChange } from "./useCanChange";
import { useSwitches } from "./useSwitches";

export function KillSwitchPage() {
  const { workspace } = useAdmin();
  const { draft, live, switchNow, write } = useSwitches();
  /** With the phone numbers that are published, because switching off does not publish new ones */
  const site = useMemo(() => ({ ...withChanges(workspace.live), switches: draft }), [workspace.live, draft]);
  const words = { offlineTitle: draft.offlineTitle, offlineText: draft.offlineText };
  const areWordsNew = words.offlineTitle !== live.offlineTitle || words.offlineText !== live.offlineText;
  return (
    <Page title="Kill switch" text="These switches work at once. They do not wait for “Publish changes”.">
      <MainSwitch />
      <Panel title="The page that visitors see while the website is off" text="WhatsApp and phone come from Settings, so that people can still reach you.">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="grid content-start gap-4">
            <TextInput
              label="Title"
              hint="Put one word between *stars* to give it a green background."
              value={draft.offlineTitle}
              onChange={(offlineTitle) => write({ offlineTitle }, "Changed the offline page")}
            />
            <TextArea label="Text" rows={4} value={draft.offlineText} onChange={(offlineText) => write({ offlineText }, "Changed the offline page")} />
            {areWordsNew && (
              <NotPublishedYet
                text={
                  live.isOffline ? "Visitors still see the words from before." : "These words go on the site when you switch it off, or when you publish them."
                }
                onPublish={() => switchNow(words, "New words for the offline page", "The new words are published.")}
              />
            )}
          </div>
          <OfflinePreview site={site} />
        </div>
      </Panel>
      <SmallSwitches />
      <AnnouncementPanel />
      <SearchEngines />
    </Page>
  );
}

/** Says in one look whether visitors see the website, and changes it */
function MainSwitch() {
  const { isLive, confirm, saving } = useAdmin();
  const isOwnServer = useIsOwnServer();
  // Until the server has it, visitors see the website as before
  const isPending = !!saving?.isSwitching;
  const { draft, live, switchNow } = useSwitches();
  const canChange = useCanChange();
  const isOff = live.isOffline;

  const switchOff = async () => {
    if (!canChange()) return;
    const yes = await confirm({
      title: "Switch the website off?",
      text: `All pages disappear, and visitors only see the message below.${isLive ? "" : " In the demo this happens in this browser only."}`,
      action: "Switch it off",
      isDangerous: true,
      word: "OFF",
    });
    if (!yes) return;
    const { offlineTitle, offlineText } = draft;
    void switchNow({ isOffline: true, offlineTitle, offlineText }, "Switched the website off", "The website is off.");
  };

  return (
    <section
      aria-label="State of the website"
      className={clsx(
        "grid gap-5 rounded-[20px] p-5 sm:p-7",
        isPending ? "bg-[#fff1d6] text-ink-500" : isOff ? "bg-[#b42318] text-white" : "bg-accent-soft text-ink-500",
      )}
    >
      <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
        <div className="flex min-w-0 grow items-center gap-4">
          <span
            className={clsx("flex size-14 shrink-0 items-center justify-center rounded-full", isOff && !isPending ? "bg-white text-[#b42318]" : "bg-accent")}
          >
            <Power className="size-7" strokeWidth={2.25} aria-hidden="true" />
          </span>
          <div className="min-w-0" role="status">
            <h2 className="text-[1.5rem] leading-tight font-bold tracking-[-0.03em] sm:text-[1.75rem]">
              {isPending ? `Switching ${isOff ? "off" : "on"} …` : isOff ? "The website is off" : "The website is on"}
            </h2>
            <p className={clsx("mt-1 text-[0.9375rem] leading-snug text-pretty", isOff && !isPending ? "text-white/85" : "text-ink-300")}>
              {isPending
                ? saving.state === "offline"
                  ? "There is no connection, so nothing has changed for visitors. Keep this page open, or do it as described below."
                  : "Nothing has changed for visitors yet."
                : isOff
                  ? "Visitors see only the message below."
                  : "Visitors see all pages."}
            </p>
          </div>
        </div>
        {isOff ? (
          <Btn
            tone="accent"
            disabled={isPending}
            icon={Power}
            className="max-sm:w-full"
            onClick={() => switchNow({ isOffline: false }, "Switched the website on", "The website is on again.")}
          >
            Switch the website on
          </Btn>
        ) : (
          <Btn tone="danger" disabled={isPending} icon={Power} className="max-sm:w-full" onClick={() => void switchOff()}>
            Switch the website off
          </Btn>
        )}
      </div>
      <p
        className={clsx("max-w-[80ch] border-t pt-4 text-[0.875rem] leading-normal text-pretty", isOff && !isPending ? "border-white/25" : "border-ink-500/12")}
      >
        {!isLive
          ? "In the demo this switches the website off in this browser only; for everybody it needs the database. Until then you can take the public website down in Vercel: "
          : `It takes a few seconds until this holds for every visitor. If this panel ever does not open, you can take the website down ${isOwnServer ? "in the terminal of the server: " : "in Vercel: "}`}
        {isOwnServer
          ? "type “clipbomber stop”, and “clipbomber start” to bring it back. The panel is closed as well in between."
          : "open the project, then Settings and General, and press “Pause Project”."}
      </p>
    </section>
  );
}

const small: { key: "hasWhatsAppButton" | "hasContactForm" | "hasMotion"; label: string; hint: string }[] = [
  { key: "hasWhatsAppButton", label: "WhatsApp button", hint: "The round green button in the corner of every page." },
  { key: "hasContactForm", label: "Contact form", hint: "Without it, the contact page asks people to message or call you." },
  { key: "hasMotion", label: "Moving videos", hint: "Without it, the clips stand still until a visitor starts them." },
];

function SmallSwitches() {
  const { live, switchNow } = useSwitches();
  const onChange = (key: keyof Switches, label: string) => (isOn: boolean) =>
    switchNow({ [key]: isOn }, `${label} switched ${isOn ? "on" : "off"}`, `${label}: ${isOn ? "on" : "off"}.`);
  return (
    <Panel title="Parts of the website" text="For days when a single thing gets in the way.">
      <div className="grid gap-5">
        {small.map(({ key, label, hint }) => (
          <Toggle key={key} label={label} hint={hint} checked={live[key]} onChange={onChange(key, label)} />
        ))}
      </div>
    </Panel>
  );
}

/** Whether search engines may show the site is decided on the page about search results */
function SearchEngines() {
  const { workspace } = useAdmin();
  const isIn = withChanges(workspace.live).isSearchable;
  return (
    <Panel
      title="Search engines"
      actions={
        <BtnLink href="/admin/search" tone="outline" size="sm">
          Open search results
        </BtnLink>
      }
    >
      <p className="text-[0.9375rem] leading-normal text-pretty text-ink-300">
        {isIn ? "They may show the website in their results." : "They are asked to stay away, so nobody finds the website through a search."}
      </p>
    </Panel>
  );
}
