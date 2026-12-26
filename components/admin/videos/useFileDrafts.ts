"use client";

import { useRef, useState } from "react";
import { newId } from "@/components/admin/ui";
import type { MediaItem } from "@/lib/cms/types";
import { saveFile } from "@/lib/cms/workspace";
import type { Details } from "./fields";
import { weight } from "./media";
import { kindOf, readPicture, readVideo, ReadError, titleFrom, type FileFacts } from "./read-file";

/** A file that was chosen, but is not in the library yet */
export type FileDraft = Details & {
  id: string;
  file: File;
  kind: "file" | "image";
  status: "reading" | "ready" | "failed" | "saving";
  /** Of reading, from 0 to 1 */
  progress: number;
  error?: string;
  facts?: FileFacts;
  frames: Blob[];
  thumbnail: Blob | null;
};

/** What a file or a link is, without its title and tags: also what changes when it is replaced */
export type Source = Pick<MediaItem, "kind" | "src" | "poster" | "width" | "height" | "duration" | "size" | "hasSound">;

const LARGE_SPACE = 30e6;

async function checkSpace(size: number) {
  const { quota, usage } = (await navigator.storage?.estimate?.().catch(() => undefined)) ?? {};
  if (quota && usage !== undefined && quota - usage < size + LARGE_SPACE)
    throw new ReadError(`This browser has no room for this file (${weight(size)}). Delete videos that you do not need, or put it on YouTube and add the link.`);
}

/** The chosen files: reads them one after another, and saves them */
export function useFileDrafts({ takes }: { takes: "all" | "file" | "image" }) {
  const [drafts, setDrafts] = useState<FileDraft[]>([]);
  const queue = useRef(Promise.resolve());
  const removed = useRef(new Set<string>());

  const patch = (id: string, next: Partial<FileDraft>) => setDrafts((now) => now.map((draft) => (draft.id === id ? { ...draft, ...next } : draft)));

  const read = async ({ id, file, kind }: FileDraft) => {
    if (removed.current.has(id)) return;
    try {
      if (kind === "image") patch(id, { status: "ready", facts: await readPicture(file) });
      else {
        const { frames, best, ...facts } = await readVideo(file, (progress) => patch(id, { progress }));
        patch(id, { status: "ready", facts, frames, thumbnail: frames[best] });
      }
    } catch (error) {
      patch(id, { status: "failed", error: error instanceof ReadError && error.message ? error.message : "This file could not be read. It may be damaged." });
    }
  };

  const problemOf = (file: File, kind: ReturnType<typeof kindOf>) => {
    if (!kind) return `"${file.name}" is not a video or picture that websites can show. Use MP4, MOV or WebM for videos, and JPG, PNG or WebP for pictures.`;
    if (takes === "file" && kind === "image") return "This is a picture. Please choose a video.";
    if (takes === "image" && kind === "file") return "This is a video. Please choose a picture.";
    if (!file.size) return "This file is empty.";
  };

  return {
    drafts,
    patch,
    add: (files: File[]) => {
      const next = files.map((file): FileDraft => {
        const kind = kindOf(file);
        const error = problemOf(file, kind);
        return {
          id: newId(),
          file,
          kind: kind ?? "file",
          status: error ? "failed" : "reading",
          error,
          progress: 0,
          frames: [],
          thumbnail: null,
          title: titleFrom(file.name),
          alt: "",
          tags: [],
        };
      });
      setDrafts((now) => [...now, ...next]);
      // One at a time: a tablet has little memory for videos
      for (const draft of next) if (!draft.error) queue.current = queue.current.then(() => read(draft));
    },
    remove: (id: string) => {
      removed.current.add(id);
      setDrafts((now) => now.filter((draft) => draft.id !== id));
    },
    /** Keeps the files that are ready, and returns them as entries of the library. What fails stays in the window with the reason. */
    save: async () => {
      const saved: MediaItem[] = [];
      // Asks the browser not to clear these files when it needs space
      void navigator.storage?.persist?.().catch(() => false);
      for (const { id, file, kind, facts, thumbnail, title, alt, tags } of drafts.filter(({ status }) => status === "ready")) {
        patch(id, { status: "saving" });
        try {
          await checkSpace(file.size);
          const src = await saveFile(file);
          const poster = thumbnail ? await saveFile(thumbnail) : undefined;
          const { width, height, duration, hasSound } = facts!;
          saved.push({
            id: newId(),
            title: title.trim(),
            alt: alt.trim() || undefined,
            tags,
            kind,
            ...{ src, poster, width, height, duration, hasSound },
            size: file.size,
            addedAt: new Date().toISOString(),
            origin: "upload",
          });
          removed.current.add(id);
          setDrafts((now) => now.filter((draft) => draft.id !== id));
        } catch (error) {
          const text = error instanceof ReadError ? error.message : "This file could not be saved. The storage of this browser may be full.";
          patch(id, { status: "failed", error: text });
        }
      }
      return saved;
    },
  };
}
