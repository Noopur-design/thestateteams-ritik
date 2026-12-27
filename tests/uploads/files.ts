import { randomBytes, randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll } from "vitest";
import { POST as complete } from "@/app/api/v1/uploads/[id]/complete/route";
import { PUT as put } from "@/app/api/v1/uploads/[id]/file/route";
import { POST as start } from "@/app/api/v1/uploads/route";
import { GET } from "@/app/files/[name]/route";
import { call } from "../helpers";

/** Uploads of a test file go into a folder of their own, which is deleted afterwards */
export function makeFolder() {
  const folder = mkdtempSync(path.join(tmpdir(), "uploads-"));
  process.env.UPLOADS_DIR = folder;
  afterAll(() => rmSync(folder, { recursive: true }));
  return folder;
}

const box = (brand: string) => Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from(`ftyp${brand}`, "latin1")]);
/** The first bytes of files of every kind */
export const starts = {
  mp4: box("isom"),
  mov: box("qt  "),
  oldMov: Buffer.concat([Buffer.from([0, 0, 0, 8]), Buffer.from("wide")]),
  webm: Buffer.concat([Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x42, 0x82, 0x84]), Buffer.from("webm")]),
  mkv: Buffer.concat([Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x42, 0x82, 0x88]), Buffer.from("matroska")]),
  jpg: Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
  png: Buffer.from("\x89PNG\r\n\x1a\n", "latin1"),
  webp: Buffer.from("RIFF\x10\x20\x30\x0aWEBPVP8 ", "latin1"),
  gif: Buffer.from("GIF89a"),
  avif: box("avif"),
  heic: box("heic"),
  m4a: box("M4A "),
  svg: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
  html: Buffer.from("<!doctype html><script>alert(1)</script>"),
  pdf: Buffer.from("%PDF-1.7"),
};
/** Such a start with random bytes after it */
export const fileOf = (kind: keyof typeof starts, size = 5000) => Buffer.concat([starts[kind], randomBytes(size - starts[kind].length)]);

export const announce = (cookie: string | undefined, body: Record<string, unknown>) => call(start, { method: "POST", body, cookie });
export const finish = (id: string, cookie?: string) => call(complete, { method: "POST", cookie, params: { id } });
export async function send(id: string, bytes: Buffer | null, cookie = "") {
  const response = await put(
    new Request(`https://clipbomber.test/api/v1/uploads/${id}/file`, {
      method: "PUT",
      body: bytes && new Uint8Array(bytes),
      headers: { host: "clipbomber.test", origin: "https://clipbomber.test", cookie, "x-forwarded-for": "10.9.9.9", "x-request-id": randomUUID() },
    }),
    { params: Promise.resolve({ id }) },
  );
  return { status: response.status, error: response.status === 204 ? undefined : (await response.json()).error };
}
/** All three steps. Answers what the last one said. */
export async function upload(cookie: string, bytes: Buffer, mime: string, name = "clip.mp4") {
  const { data } = await announce(cookie, { name, mime, size: bytes.length });
  await send(data.id, bytes, cookie);
  return { id: data.id as string, ...(await finish(data.id, cookie)) };
}
export const load = (name: string, headers: Record<string, string> = {}, method = "GET") =>
  GET(new Request(`https://clipbomber.test/files/${encodeURIComponent(name)}`, { headers, method }), { params: Promise.resolve({ name }) });
