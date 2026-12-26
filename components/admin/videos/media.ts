"use client";

import { useState } from "react";
import type { MediaItem } from "@/lib/cms/types";
import { toVideo } from "@/lib/cms/video";

export const kindNames: Record<MediaItem["kind"], string> = { file: "Video file", youtube: "YouTube", image: "Picture" };

/** The address of the thumbnail */
export const pictureOf = (item: MediaItem) => (item.kind === "image" ? item.src : toVideo(item).poster);
export const isVideo = ({ kind }: Pick<MediaItem, "kind">) => kind !== "image";

/** "0:07" */
export const length = (seconds: number | undefined) => {
  if (!seconds) return "";
  const whole = Math.max(1, Math.round(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};
/** "1.2 MB" */
export const weight = (bytes: number | undefined) => {
  if (!bytes) return "";
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(1)} GB`;
  return bytes >= 1e6 ? `${(bytes / 1e6).toFixed(bytes >= 1e7 ? 0 : 1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`;
};
/** The cards of the site are 9:16. A little wider still looks right. */
const isTall = ({ width, height }: Pick<MediaItem, "width" | "height">) => width / height <= 0.7;
export const shapeName = (item: Pick<MediaItem, "width" | "height">) => (isTall(item) ? "Tall" : item.width > item.height ? "Wide" : "Almost square");

/** Visitors on a phone wait for more than this */
const HEAVY = 20e6;
/** What the owner should know about a video before it goes on a page. Nothing here forbids it. */
export const advice = ({ kind, width, height, size, isHevc }: Pick<MediaItem, "kind" | "width" | "height" | "size"> & { isHevc?: boolean }) => {
  if (kind === "image") return [];
  return [
    !isTall({ width, height }) &&
      `This video is ${width > height ? "wide" : "not as tall as the cards"}. The cards on the site are 9:16, so they cut off the left and right side and show the middle.`,
    kind === "file" && (size ?? 0) > HEAVY && `This file is large (${weight(size)}). On a phone, visitors wait before it plays. Under 5 MB is good for a clip.`,
    isHevc && "This video is saved as HEVC, the format of new iPhones. Many Windows computers and Android phones cannot play it. Export it as MP4 with H.264.",
  ].filter((text) => typeof text === "string");
};

const normal = (text: string) => text.toLowerCase().normalize("NFKD");
/** Whether every word of the search is in one of the texts */
export const isMatch = (query: string, ...texts: (string | undefined)[]) => {
  const all = normal(texts.filter(Boolean).join(" "));
  return normal(query)
    .split(/\s+/)
    .every((word) => all.includes(word));
};
export const matches = (item: MediaItem, query: string) => isMatch(query, item.title, item.alt, ...item.tags);

export const tagsOf = (media: MediaItem[]) => [...new Set(media.flatMap(({ tags }) => tags))].sort((a, b) => a.localeCompare(b));

/** "1 place", "3 places" */
export const count = (number: number, one: string, many = `${one}s`) => `${number} ${number === 1 ? one : many}`;

/**
 * Counts how often a window was opened. As its key, the window starts afresh each time, and stays in place while it closes.
 * It is 0 until the first time, so that a list with a window for every row stays light.
 */
export function useRound(isOpen: boolean) {
  const [state, setState] = useState({ isOpen, round: isOpen ? 1 : 0 });
  if (state.isOpen !== isOpen) setState({ isOpen, round: state.round + (isOpen ? 1 : 0) });
  return state.round;
}
