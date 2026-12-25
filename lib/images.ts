import "server-only";
import images from "@/content/images.json";
import type { ImageData } from "./types";

type Entry = Pick<ImageData, "width" | "height" | "blur" | "animated">;

/** Looks up a picture in public/images by file name, with its size and blurred preview */
export function getImage(name: string, { alt = "", blur = true }: { alt?: string; blur?: boolean } = {}): ImageData {
  const entry = (images as Record<string, Entry>)[name];
  if (!entry) throw new Error(`"${name}" is not in content/images.json`);
  return { src: `/images/${name}`, alt, ...entry, blur: blur ? entry.blur : undefined };
}
