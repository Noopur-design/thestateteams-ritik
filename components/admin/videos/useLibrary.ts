"use client";

import { useMemo } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { newId } from "@/components/admin/ui";
import type { MediaItem, VideoRef } from "@/lib/cms/types";
import { usesByVideo, withOther, type Use } from "@/lib/cms/uses";
import { deleteFile, isLocal } from "@/lib/cms/workspace";

const none: Use[] = [];

/** The library with everything that can be done to it. Whatever is taken out leaves no trace on any page. */
export function useLibrary() {
  const { site, workspace, change, me } = useAdmin();
  const uses = useMemo(() => usesByVideo(site), [site]);

  /**
   * Deletes files of the demo that nothing needs any more. The published site and its older versions may still show them. On the
   * server, the daily job does this.
   */
  const dropFiles = (addresses: (string | undefined)[], media: MediaItem[]) => {
    const files = addresses.filter(isLocal);
    if (!files.length) return;
    const needed = JSON.stringify([workspace.live, workspace.versions, { ...workspace.draft, media }]);
    for (const address of files) if (!needed.includes(address)) void deleteFile(address).catch(() => undefined);
  };

  /** Puts another video, or none, wherever one of these was */
  const swap = (ids: string[], other: VideoRef, note: string) => {
    const next = withOther(site, ids, other);
    change("places", next.places, note);
    change("reel", next.reel, note);
    change("rows", next.rows, note);
    change("portfolio", next.portfolio, note);
    change("posts", next.posts, note);
  };

  return {
    site,
    media: site.media,
    usesOf: (id: string) => uses.get(id) ?? none,
    canEdit: me.role !== "viewer",
    swap,
    /** New entries, and with a category also in the portfolio */
    add: (items: MediaItem[], category?: string) => {
      const [first] = items;
      const note = items.length === 1 ? `Uploaded "${first.title}"` : `Uploaded ${items.length} files`;
      change("media", (now) => [...items, ...now], note);
      if (category)
        change("portfolio", (now) => [...items.filter(({ kind }) => kind !== "image").map(({ id }) => ({ id: newId(), mediaId: id, category })), ...now], note);
    },
    update: (id: string, next: Partial<MediaItem>, note: string) => {
      change("media", (now) => now.map((item) => (item.id === id ? { ...item, ...next } : item)), note);
      const old = site.media.find((item) => item.id === id);
      if (!old) return;
      const media = site.media.map((item) => (item.id === id ? { ...item, ...next } : item));
      if ("src" in next || "poster" in next) dropFiles([old.src, old.poster], media);
    },
    addTags: (ids: string[], tags: string[], note: string) =>
      change("media", (now) => now.map((item) => (ids.includes(item.id) ? { ...item, tags: [...new Set([...item.tags, ...tags])] } : item)), note),
    remove: (ids: string[], other: VideoRef, note: string) => {
      const [gone, media] = [site.media.filter(({ id }) => ids.includes(id)), site.media.filter(({ id }) => !ids.includes(id))];
      if (ids.some((id) => uses.has(id))) swap(ids, other, note);
      change("media", media, note);
      dropFiles(
        gone.flatMap(({ src, poster }) => [src, poster]),
        media,
      );
    },
  };
}
