import type { VideoData } from "@/lib/types";
import type { MediaItem } from "./types";

/** A YouTube address in any of its forms, or a bare id. Null if there is no video in it. */
export function youtubeId(address: string): string | null {
  const text = address.trim();
  if (/^[\w-]{11}$/.test(text)) return text;
  const match = text.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:shorts\/|embed\/|live\/|v\/|watch\?(?:[^#]*&)?v=))([\w-]{11})(?![\w-])/i);
  return match?.[1] ?? null;
}

/** The picture that YouTube itself makes: tall for a Short, wide for other videos */
export const youtubePoster = (id: string, isTall: boolean) => `https://i.ytimg.com/vi/${id}/${isTall ? "oar2" : "mqdefault"}.jpg`;

/** A library item in the form that the players take */
export function toVideo({ kind, src, poster, width, height, alt }: MediaItem): VideoData {
  const shape = { poster, width, height, alt };
  return kind === "youtube" ? { ...shape, youtube: src, poster: poster ?? youtubePoster(src, height > width) } : { ...shape, src };
}
