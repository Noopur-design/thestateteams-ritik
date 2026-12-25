import { readFileSync } from "node:fs";
import path from "node:path";

export type PageInfo = {
  file: string;
  title: string;
  description: string;
  ogImage: string;
  modified: string;
  /** Position of the highlighted item in the top menu, or -1 */
  nav: number;
  /** Extra stylesheets this page needs, from content/styles */
  styles: string[];
  links: string[];
};

const root = path.join(process.cwd(), "content");
const cache = new Map<string, string>();

/** Reads a file from content/. Cached in production, always fresh in development. */
export function read(file: string): string {
  const hit = cache.get(file);
  if (hit !== undefined && process.env.NODE_ENV === "production") return hit;
  const text = readFileSync(path.join(root, file), "utf8");
  cache.set(file, text);
  return text;
}

let index: Record<string, PageInfo> | undefined;

export function pages(): Record<string, PageInfo> {
  if (!index || process.env.NODE_ENV !== "production") index = JSON.parse(read("site.json"));
  return index!;
}

export const pathOf = (slug?: string[]) => "/" + (slug ?? []).join("/");
