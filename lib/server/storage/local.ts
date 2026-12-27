import "server-only";
import { createWriteStream } from "node:fs";
import { mkdir, open, rename, rm, stat, statfs } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { START, uploadTypes } from "@/lib/cms/upload-rules";
import { env } from "@/lib/server/env";
import { badRequest, invalid } from "@/lib/server/errors";
import type { Storage } from ".";

/** Only names that we make ourselves, so that no name leads out of the folder */
const NAME = new RegExp(`^[0-9a-f]{32}\\.(${Object.values(uploadTypes).join("|")})$`);
const inFolder = (name: string) => {
  if (!NAME.test(name)) throw new Error("This is no name of a file");
  return path.resolve(/*turbopackIgnore: true*/ env.uploadsDir, name);
};
/** This much of the disk stays free, in bytes */
const SPARE = 3e9;
/** Until a file was checked it has another name, which nobody can ask for */
const unchecked = (name: string) => `${inFolder(name)}.part`;

const orNothing = <T>(work: Promise<T>) =>
  work.catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return undefined;
    throw error;
  });

/** A folder on this computer: for development, tests and a server of your own */
export const local: Storage = {
  ticket: async ({ id, size }) => {
    await mkdir(env.uploadsDir, { recursive: true });
    const { bavail, bsize } = await statfs(env.uploadsDir);
    // The database lies on the same disk. When that is full, nobody can log in any more to delete something.
    if (bavail * bsize - size < SPARE) throw invalid("The disk of the server is nearly full. Delete videos that you do not need, or take a larger plan.");
    return { id, way: "server" };
  },
  look: async (name) => {
    const file = await orNothing(open(unchecked(name)));
    if (!file) return undefined;
    try {
      const { bytesRead, buffer } = await file.read(Buffer.alloc(START), 0, START, 0);
      return { size: (await file.stat()).size, start: new Uint8Array(buffer.subarray(0, bytesRead)) };
    } finally {
      await file.close();
    }
  },
  publish: async (name) => {
    const isMoved = await orNothing(rename(unchecked(name), inFolder(name)).then(() => true));
    if (!isMoved) await stat(inFolder(name));
    return `/files/${name}`;
  },
  remove: async (names) => {
    await Promise.all(names.flatMap((name) => [rm(inFolder(name), { force: true }), rm(unchecked(name), { force: true })]));
  },
};

/** Writes what arrives to the disk piece by piece, so that a large file never lies in the memory. Stops at the size that was announced. */
export async function receive(name: string, body: ReadableStream<Uint8Array> | null, size: number) {
  const target = unchecked(name);
  await mkdir(path.dirname(target), { recursive: true });
  let count = 0;
  try {
    await pipeline(
      Readable.fromWeb(body as Parameters<typeof Readable.fromWeb>[0]),
      async function* (chunks: AsyncIterable<Uint8Array>) {
        for await (const chunk of chunks) {
          count += chunk.byteLength;
          if (count > size) throw invalid("This file is larger than it was announced.");
          yield chunk;
        }
        if (count < size) throw new Error("The file ended too early");
      },
      createWriteStream(target),
    );
  } catch (error) {
    await rm(target, { force: true });
    // Errors of the disk name what the system was asked to do. All others mean that the connection broke off.
    if (count > size || (error as NodeJS.ErrnoException).syscall) throw error;
    throw badRequest("The file did not arrive completely. Please try again.", "not_complete");
  }
}

const mimeOf = (name: string) => Object.entries(uploadTypes).find(([, ending]) => name.endsWith(`.${ending}`))![0];
const PIECE = 256 * 1024;

/** The first and last byte that were asked for, "bad" if there are none, or undefined for the whole file */
function rangeOf(header: string | null, size: number) {
  const [, first, last] = header?.match(/^bytes=(\d*)-(\d*)$/) ?? [];
  if (!first && !last) return undefined;
  // "-500" are the last 500 bytes
  const start = first ? Number(first) : Math.max(0, size - Number(last));
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1;
  return start > end ? "bad" : { start, end };
}

/**
 * Answers GET and HEAD for /files/<name>. Videos are asked for in ranges, and Safari does not play them without. There is no
 * Content-Length, because Next.js takes it off every answer of a route.
 */
export async function serve(request: Request, name: string) {
  const file = NAME.test(name) ? await orNothing(open(inFolder(name))) : undefined;
  if (!file) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const { size } = await file.stat();
  const range = rangeOf(request.headers.get("range"), size);
  const etag = `"${name}"`;
  const headers = new Headers({
    "Content-Type": mimeOf(name),
    // The type above holds, whatever is in the file
    "X-Content-Type-Options": "nosniff",
    "Content-Disposition": `inline; filename="${name}"`,
    // Another file gets another name
    "Cache-Control": "public, max-age=31536000, immutable",
    "Accept-Ranges": "bytes",
    ETag: etag,
  });
  const answer = async (status: number) => {
    await file.close();
    return new Response(null, { status, headers });
  };
  if (request.headers.get("if-none-match") === etag) return answer(304);
  if (range === "bad") {
    headers.set("Content-Range", `bytes */${size}`);
    return answer(416);
  }
  const { start, end } = range ?? { start: 0, end: size - 1 };
  if (range) headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  const status = range ? 206 : 200;
  if (request.method === "HEAD") return answer(status);

  let at = start;
  const body = new ReadableStream<Uint8Array>({
    pull: async (controller) => {
      try {
        const { bytesRead, buffer } = await file.read(new Uint8Array(Math.min(PIECE, end - at + 1)), 0, null, at);
        at += bytesRead;
        if (bytesRead) controller.enqueue(buffer.subarray(0, bytesRead));
        if (!bytesRead || at > end) {
          await file.close();
          controller.close();
        }
      } catch (error) {
        await file.close();
        throw error;
      }
    },
    cancel: () => file.close(),
  });
  return new Response(body, { status, headers });
}
