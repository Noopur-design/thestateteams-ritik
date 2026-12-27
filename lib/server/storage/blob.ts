import "server-only";
import { BlobNotFoundError, del, head } from "@vercel/blob";
import { generateClientTokenFromReadWriteToken } from "@vercel/blob/client";
import { START } from "@/lib/cms/upload-rules";
import { env } from "@/lib/server/env";
import type { Storage } from ".";

/** Hours that the browser has to send a file: 300 MB take a while on a phone */
const HOURS = 2;
const PATIENCE = 10_000;
const YEAR = 365 * 86_400;

const options = () => ({ token: env.blobToken, abortSignal: AbortSignal.timeout(PATIENCE) });
const find = async (path: string) => {
  try {
    return await head(path, options());
  } catch (error) {
    if (error instanceof BlobNotFoundError) return undefined;
    throw error;
  }
};

/** Reads the beginning and hangs up, also when the storage sends the whole file */
async function startOf(url: string) {
  const response = await fetch(url, { headers: { Range: `bytes=0-${START - 1}` }, cache: "no-store", signal: AbortSignal.timeout(PATIENCE) });
  if (!response.ok || !response.body) throw new Error(`The storage answered with ${response.status}`);
  const reader = response.body.getReader();
  let start = Buffer.alloc(0);
  while (start.length < START) {
    const { done, value } = await reader.read();
    if (done) break;
    start = Buffer.concat([start, value]);
  }
  await reader.cancel();
  return new Uint8Array(start.subarray(0, START));
}

/**
 * Vercel Blob. The browser sends the file straight to it, because a function takes 4.5 MB at most. The token that it gets is only
 * good for this one name, type and size, and never writes over a file.
 */
export const blob: Storage = {
  ticket: async ({ id, path, mime, size }) => ({
    id,
    way: "blob",
    path,
    token: await generateClientTokenFromReadWriteToken({
      token: env.blobToken,
      pathname: path,
      allowedContentTypes: [mime],
      maximumSizeInBytes: size,
      validUntil: Date.now() + HOURS * 3_600_000,
      // A changed file gets another name, so browsers may keep this one
      cacheControlMaxAge: YEAR,
    }),
  }),
  look: async (path) => {
    const file = await find(path);
    return file && { size: file.size, start: await startOf(file.url) };
  },
  publish: async (path) => {
    const file = await find(path);
    if (!file) throw new Error("The file is gone");
    return file.url;
  },
  remove: async (paths) => {
    if (paths.length) await del(paths, options());
  },
};
