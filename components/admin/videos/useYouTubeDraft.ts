"use client";

import { useEffect, useState } from "react";
import { newId } from "@/components/admin/ui";
import type { MediaItem } from "@/lib/cms/types";
import { youtubeId } from "@/lib/cms/video";
import { saveFile } from "@/lib/cms/workspace";
import type { Details } from "./fields";
import { pictureSize } from "./read-file";

type Shape = "tall" | "wide";
const sizes = { tall: { width: 1080, height: 1920 }, wide: { width: 1920, height: 1080 } };
const empty: Details = { title: "", alt: "", tags: [] };

/** The pictures that YouTube made of a video: three moments in its own shape, or else the one that every video has */
export async function picturesOf(id: string) {
  const load = async (name: string) => {
    const url = `https://i.ytimg.com/vi/${id}/${name}.jpg`;
    const size = await pictureSize(url);
    // For a missing picture YouTube may send a grey one, 120 pixels wide
    return size && size.width > 120 ? [{ url, ...size }] : [];
  };
  const own = (await Promise.all(["oar2", "oar1", "oar3"].map(load))).flat();
  const [first] = own;
  const shape: Shape | undefined = first && (first.height > first.width ? "tall" : "wide");
  if (own.length) return { shape, urls: own.map(({ url }) => url) };
  // The other sizes of the same picture. The last one has black bars around a wide video.
  for (const name of ["hq720", "mqdefault", "hqdefault"]) {
    const found = await load(name);
    if (found.length) return { shape, urls: found.map(({ url }) => url) };
  }
  return { shape, urls: [] };
}

/** A pasted YouTube link: asks YouTube for its title and pictures, and turns it into an entry of the library */
export function useYouTubeDraft() {
  const [link, setLink] = useState("");
  const [round, setRound] = useState(0);
  const [status, setStatus] = useState<"idle" | "asking" | "known" | "unknown" | "refused">("idle");
  const [error, setError] = useState("");
  const [author, setAuthor] = useState("");
  const [details, setDetails] = useState(empty);
  const [shape, setShape] = useState<Shape>("tall");
  const [pictures, setPictures] = useState<string[]>([]);
  const [picture, setPicture] = useState<Blob | string | null>(null);
  const id = youtubeId(link);
  const isShortLink = /\/shorts\//.test(link);

  useEffect(() => {
    if (!id) return;
    const abort = new AbortController();
    setStatus("asking");
    setError("");
    setAuthor("");
    setPicture(null);
    setPictures([]);
    void picturesOf(id).then(({ shape: found, urls }) => {
      if (abort.signal.aborted) return;
      setShape(found ?? (isShortLink ? "tall" : "wide"));
      setPictures(urls);
      setPicture((now) => now ?? urls[0] ?? null);
    });
    fetch(`/api/youtube?id=${id}`, { signal: abort.signal })
      .then(async (response) => ({ status: response.status, ...((await response.json()) as { title?: string; author?: string; error?: string }) }))
      .then((answer) => {
        if (answer.error) {
          setStatus(answer.status < 500 ? "refused" : "unknown");
          setError(answer.error);
          return;
        }
        setStatus("known");
        setAuthor(answer.author ?? "");
        setDetails((now) => (now.title ? now : { ...now, title: answer.title ?? "" }));
      })
      .catch(() => {
        if (abort.signal.aborted) return;
        setStatus("unknown");
        setError("YouTube could not be asked for the title. Please type it yourself.");
      });
    return () => abort.abort();
  }, [id, isShortLink, round]);

  const clear = () => {
    setLink("");
    setStatus("idle");
    setError("");
    setDetails(empty);
    setPicture(null);
    setPictures([]);
  };

  return {
    link,
    setLink: (next: string) => {
      // Another video gets another title
      if (id && youtubeId(next) !== id) setDetails((now) => ({ ...now, title: "" }));
      setLink(next);
    },
    id,
    status: id ? status : "idle",
    error: id ? error : "",
    author,
    askAgain: () => setRound((now) => now + 1),
    details,
    change: (next: Partial<Details>) => setDetails((now) => ({ ...now, ...next })),
    shape,
    setShape,
    ratio: sizes[shape].width / sizes[shape].height,
    pictures,
    picture,
    setPicture,
    clear,
    save: async (): Promise<MediaItem> => ({
      id: newId(),
      title: details.title.trim(),
      alt: details.alt.trim() || undefined,
      tags: details.tags,
      kind: "youtube",
      src: id!,
      poster: picture instanceof Blob ? await saveFile(picture) : (picture ?? undefined),
      ...sizes[shape],
      addedAt: new Date().toISOString(),
      origin: "upload",
    }),
  };
}
