import "server-only";
import type { Ticket, UploadType } from "@/lib/cms/upload-rules";
import { env } from "@/lib/server/env";
import { unavailable } from "@/lib/server/errors";
import { blob } from "./blob";
import { local } from "./local";

/** Where uploaded files are kept. `path` is the random name of a file. */
export type Storage = {
  /** Tells the browser how to send a file */
  ticket: (file: { id: string; path: string; mime: UploadType; size: number }) => Promise<Ticket>;
  /** The size and the first bytes of what has arrived, or undefined */
  look: (path: string) => Promise<{ size: number; start: Uint8Array } | undefined>;
  /** Hands a file that was checked to visitors, and returns its address. Doing it twice changes nothing. */
  publish: (path: string) => Promise<string>;
  /** Files that are gone already are no problem */
  remove: (paths: string[]) => Promise<void>;
};

/** Vercel Blob with its token, a folder without it */
export function storage(): Storage {
  if (env.blobToken) return blob;
  // What a function on Vercel writes to its disk is gone a moment later
  if (env.isOnVercel) throw unavailable("There is no storage for files yet. On Vercel, open Storage, create a public Blob store and connect it.", "no_storage");
  return local;
}
