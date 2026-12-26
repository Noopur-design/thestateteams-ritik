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

/** The site as visitors see it: what is written in content/, with everything that was changed in the admin panel */
export const useSite = () => use(SiteContext);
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

type Props = {
  /** Changes from a database, once there is one. They would come from the server and hold for every visitor. */
  saved?: Partial<SiteDoc> | null;
  children: ReactNode;
};

export function SiteProvider({ saved, children }: Props) {
  const [demo, setDemo] = useState<{ changes: Partial<SiteDoc>; isPreview: boolean } | null>(null);
  const pathname = usePathname();

  // The demo account keeps its changes in this browser. Everybody else stops at the first line.
  useEffect(() => {
    let stop: (() => void) | undefined;
    let isGone = false;
    const start = async () => {
      if (stop) return;
      const { isDemoOn, onWorkspaceChange, readWorkspace, showsDraft } = await import("@/lib/cms/workspace");
      if (isGone) return;
      const read = async () => {
        const workspace = isDemoOn() ? await readWorkspace().catch(() => undefined) : undefined;
        const isPreview = showsDraft();
        if (!isGone) setDemo(workspace ? { changes: isPreview ? workspace.draft : workspace.live, isPreview } : null);
      };
      stop = onWorkspaceChange(() => void read());
      void read();
    };
    if (mayBeDemo()) void start();
    return () => {
      isGone = true;
      stop?.();
    };
  }, []);

  const site = useMemo(() => withChanges(saved, demo?.changes), [saved, demo]);

  // Ends the pause again only if it came from here, and not from the pause button of the visitor
  const { hasMotion } = site.switches;
  useEffect(() => {
    if (hasMotion || motionPaused.get()) return;
    motionPaused.set(true);
    return () => motionPaused.set(false);
  }, [hasMotion]);

  // Search results and link previews get their titles from the server. In the demo, at least the tab follows.
  useEffect(() => {
    const title = demo && site.seo[pathname]?.title;
    if (title) document.title = titleOf(title, site.name);
  }, [demo, site, pathname]);

  return (
    <SiteContext value={site}>
      {/* The preview in the panel goes on showing the pages, so that they can be prepared while the site is off */}
      {site.switches.isOffline && !demo?.isPreview ? <OfflinePage /> : children}
      {demo && !demo.isPreview && Object.keys(demo.changes).length > 0 && <DemoBar {...site.switches} />}
    </SiteContext>
  );
}
