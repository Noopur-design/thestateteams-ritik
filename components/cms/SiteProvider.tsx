"use client";

import { usePathname } from "next/navigation";
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from "react";
import { defaults, withChanges } from "@/lib/cms/defaults";
import { linksOf } from "@/lib/cms/links";
import { videoAt } from "@/lib/cms/places";
import type { SiteDoc } from "@/lib/cms/types";
import { titleOf } from "@/lib/cms/texts";
import { toVideo } from "@/lib/cms/video";
import { motionPaused } from "@/lib/motion";
import type { VideoData } from "@/lib/types";
import { DemoBar } from "./DemoBar";
import { OfflinePage } from "./OfflinePage";

const SiteContext = createContext<SiteDoc>(defaults);
const LiveContext = createContext(false);

/** The site as visitors see it: what is written in content/, with everything that was changed in the admin panel */
export const useSite = () => use(SiteContext);
/** With a database, what was published holds for every visitor and enquiries are stored. Without one there is only the demo. */
export const useIsLive = () => use(LiveContext);
export const useLinks = () => {
  const site = useSite();
  return useMemo(() => linksOf(site), [site]);
};
/** A title, paragraph or button from lib/cms/texts.ts */
export const useText = () => {
  const { text } = useSite();
  return (key: string) => text[key] ?? "";
};
/** Whether a section from lib/cms/sections.ts is switched on */
export const useIsShown = () => {
  const { hidden } = useSite();
  return (id: string) => !hidden.includes(id);
};

const findVideo = ({ media }: SiteDoc, id: string | null | undefined): VideoData | null => {
  const item = id && media.find((entry) => entry.id === id);
  return item && item.kind !== "image" ? toVideo(item) : null;
};
/** The video at a place from lib/cms/places.ts, or null if there is none */
export const useVideoAt = () => {
  const site = useSite();
  return (place: string) => findVideo(site, videoAt(site.places, place));
};
/** A video from the library by its id */
export const useVideo = () => {
  const site = useSite();
  return (id: string) => findVideo(site, id);
};

/** Some browsers refuse every question about their storage. Those visitors get the normal site. */
export const mayBeDemo = () => {
  try {
    return !!localStorage.getItem("clipbomber-demo-is-on");
  } catch {
    return false;
  }
};

/** Changes that only this browser shows */
type Local = { changes: Partial<SiteDoc>; isPreview: boolean };
type Show = (local: Local | null) => void;

/** The demo account keeps its changes in this browser */
async function followDemo(show: Show) {
  const { isDemoOn, onWorkspaceChange, readWorkspace, showsDraft } = await import("@/lib/cms/workspace");
  const read = async () => {
    const workspace = isDemoOn() ? await readWorkspace().catch(() => undefined) : undefined;
    const isPreview = showsDraft();
    show(workspace ? { changes: isPreview ? workspace.draft : workspace.live, isPreview } : null);
  };
  void read();
  return onWorkspaceChange(() => void read());
}

/** With a database, the preview inside the panel gets the draft from the panel around it. Nobody else can speak on this channel. */
async function followDraft(show: Show) {
  const { showsDraft } = await import("@/lib/cms/workspace");
  if (!showsDraft()) return () => {};
  const channel = new BroadcastChannel("clipbomber-live-draft");
  channel.onmessage = ({ data }: MessageEvent<{ type: string; draft?: Partial<SiteDoc> }>) => {
    if (data.type === "draft" && data.draft) show({ changes: data.draft, isPreview: true });
  };
  channel.postMessage({ type: "hello" });
  return () => channel.close();
}

type Props = {
  /** What was published, from the server. Null without a database: then there is only the demo. */
  saved?: Partial<SiteDoc> | null;
  children: ReactNode;
};

export function SiteProvider({ saved, children }: Props) {
  const [local, setLocal] = useState<Local | null>(null);
  const pathname = usePathname();
  const isLive = !!saved;

  // Visitors stop at the first line, and download nothing of this
  useEffect(() => {
    if (isLive ? window.self === window.top : !mayBeDemo()) return;
    let isGone = false;
    const following = (isLive ? followDraft : followDemo)((next) => !isGone && setLocal(next));
    return () => {
      isGone = true;
      void following.then((stop) => stop());
    };
  }, [isLive]);

  const site = useMemo(() => withChanges(local ? local.changes : saved), [saved, local]);

  // Ends the pause again only if it came from here, and not from an open clip of the portfolio
  const { hasMotion } = site.switches;
  useEffect(() => {
    if (hasMotion || motionPaused.get()) return;
    motionPaused.set(true);
    return () => motionPaused.set(false);
  }, [hasMotion]);

  // Search results and link previews get their titles from the server. For changes in this browser, at least the tab follows.
  useEffect(() => {
    const title = local && site.seo[pathname]?.title;
    if (title) document.title = titleOf(title, site.name);
  }, [local, site, pathname]);

  return (
    <LiveContext value={isLive}>
      <SiteContext value={site}>
        {/* The preview in the panel goes on showing the pages, so that they can be prepared while the site is off */}
        {site.switches.isOffline && !local?.isPreview ? <OfflinePage /> : children}
        {local && !local.isPreview && Object.keys(local.changes).length > 0 && <DemoBar {...site.switches} />}
      </SiteContext>
    </LiveContext>
  );
}
