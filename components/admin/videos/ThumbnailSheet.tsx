"use client";

import { useEffect, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Sheet } from "@/components/admin/ui";
import { useFileUrl } from "@/hooks/useFileUrl";
import type { MediaItem } from "@/lib/cms/types";
import { isLocal, saveFile } from "@/lib/cms/workspace";
import { pictureOf, useRound } from "./media";
import { readFrames, reasonOf } from "./read-file";
import { ThumbnailChooser } from "./ThumbnailChooser";
import { useLibrary } from "./useLibrary";
import { picturesOf } from "./useYouTubeDraft";

type Props = { item: MediaItem; isOpen: boolean; onClose: () => void };

/** Gives a video in the library another thumbnail */
export function ThumbnailSheet(props: Props) {
  const round = useRound(props.isOpen);
  return round ? <ThumbnailWindow key={round} {...props} /> : null;
}

function ThumbnailWindow({ item, isOpen, onClose }: Props) {
  const { toast, isLive } = useAdmin();
  const { update } = useLibrary();
  const src = useFileUrl(item.kind === "file" ? item.src : undefined);
  const [options, setOptions] = useState<(Blob | string)[]>([]);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [picture, setPicture] = useState<Blob | string | null>(null);
  const [isSaving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let isGone = false;
    const keep = (next: (Blob | string)[]) => !isGone && setOptions(next);
    if (item.kind === "youtube") void picturesOf(item.src).then(({ urls }) => keep(urls));
    else if (src)
      readFrames(src, (part) => !isGone && setProgress(part))
        .then(({ frames }) => keep(frames))
        .catch((problem) => !isGone && setError(reasonOf(problem, "The moments of this video could not be read.")));
    return () => {
      isGone = true;
    };
  }, [isOpen, item.kind, item.src, src]);

  const save = async () => {
    if (!picture) return;
    setSaving(true);
    try {
      const poster = picture instanceof Blob ? await saveFile(picture) : picture;
      update(item.id, { poster }, `Changed the thumbnail of "${item.title}"`);
      toast("The thumbnail is changed.");
      onClose();
    } catch (problem) {
      setError(
        reasonOf(
          problem,
          isLive ? "The picture could not be saved. Please try again." : "The picture could not be saved. The storage of this browser may be full.",
        ),
      );
      setSaving(false);
    }
  };

  const isReading = item.kind === "file" && !options.length && !error;
  const now = pictureOf(item);
  return (
    <Sheet
      title="Change the thumbnail"
      isOpen={isOpen}
      onClose={onClose}
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn tone="main" disabled={!picture || isSaving} onClick={() => void save()}>
            {isSaving ? "Saving …" : "Use this thumbnail"}
          </Btn>
        </>
      }
    >
      <div className="grid gap-3">
        <p className="text-[0.9375rem] leading-normal text-pretty text-ink-300">
          {item.kind === "file" ? "Choose a moment of the video, or a picture of your own." : "Choose a picture that YouTube made, or one of your own."}
        </p>
        {isReading && (
          <p role="status" className="text-[0.875rem] text-ink-300">
            Reading the video, {Math.round(progress * 100)}% …
          </p>
        )}
        {error && (
          <p role="alert" className="text-[0.875rem] leading-snug text-[#b42318]">
            {error}
          </p>
        )}
        <ThumbnailChooser options={options} value={picture ?? (now && !isLocal(now) ? now : null)} onChange={setPicture} ratio={item.width / item.height} />
      </div>
    </Sheet>
  );
}
