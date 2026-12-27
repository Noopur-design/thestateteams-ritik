import { getPayloadFromClientToken } from "@vercel/blob/client";
import { afterAll, afterEach, beforeEach, expect, test, vi } from "vitest";
import { storage } from "@/lib/server/storage";
import { closeDb, db, login, sql } from "../helpers";
import { announce, fileOf, finish, send } from "./files";

/**
 * Vercel Blob, played by a map: the library is the one that runs in production, only the network is not there.
 * This shows that we call it in the right way, not that the service answers as expected.
 */
const files = new Map<string, Buffer>();
const HOST = "https://teststore.public.blob.vercel-storage.com";
const requests: { method: string; url: URL; headers: Headers }[] = [];

const service: typeof fetch = async (input, init) => {
  const url = new URL(String(input));
  const headers = new Headers(init?.headers);
  requests.push({ method: init?.method ?? "GET", url, headers });
  if (url.origin === HOST) {
    const file = files.get(url.pathname.slice(1));
    // Sends everything, although only the beginning was asked for
    return file ? new Response(new Uint8Array(file)) : new Response(null, { status: 404 });
  }
  if (headers.get("authorization") !== `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`) return Response.json({ error: { code: "forbidden" } }, { status: 403 });
  if (url.pathname.endsWith("/delete")) {
    for (const name of JSON.parse(String(init?.body)).urls) files.delete(name);
    return Response.json(null);
  }
  const name = url.searchParams.get("url")!;
  const file = files.get(name);
  if (!file) return Response.json({ error: { code: "not_found" } }, { status: 404 });
  return Response.json({ url: `${HOST}/${name}`, pathname: name, size: file.length, contentType: "video/mp4", uploadedAt: new Date().toISOString() });
};

beforeEach(() => {
  process.env.BLOB_READ_WRITE_TOKEN = ["vercel", "blob", "rw", "teststore", "0123456789"].join("_");
  vi.stubGlobal("fetch", vi.fn(service));
  files.clear();
  requests.length = 0;
});
afterEach(() => {
  delete process.env.BLOB_READ_WRITE_TOKEN;
  vi.unstubAllGlobals();
});
afterAll(closeDb);

test("the browser gets a token for one file of one type and size", async () => {
  const { cookie } = await login("editor");
  const { data } = await announce(cookie, { name: "clip.mp4", mime: "video/mp4", size: 5000 });
  expect(data).toMatchObject({ way: "blob", path: expect.stringMatching(/^[0-9a-f]{32}\.mp4$/) });
  expect(data.token).not.toContain(process.env.BLOB_READ_WRITE_TOKEN);
  const payload = getPayloadFromClientToken(data.token);
  expect(payload).toMatchObject({ pathname: data.path, allowedContentTypes: ["video/mp4"], maximumSizeInBytes: 5000 });
  expect(payload.allowOverwrite).toBeFalsy();
  const hours = (payload.validUntil! - Date.now()) / 3_600_000;
  expect(hours).toBeGreaterThan(1.9);
  expect(hours).toBeLessThanOrEqual(2);
  // Our own server does not take the file as well
  expect((await send(data.id, fileOf("mp4"), cookie)).status).toBe(404);
});

test("what has arrived is checked, and its address handed out", async () => {
  const { cookie } = await login("editor");
  const { data } = await announce(cookie, { name: "clip.mp4", mime: "video/mp4", size: 5000 });
  expect((await finish(data.id, cookie)).error.code).toBe("not_arrived");
  files.set(data.path, fileOf("mp4", 5000));
  expect(await finish(data.id, cookie)).toMatchObject({ status: 200, data: { url: `${HOST}/${data.path}` } });
  expect(requests.find(({ url }) => url.origin === HOST)?.headers.get("range")).toBe("bytes=0-63");
  // The key of the storage goes to nobody but its API
  expect(requests.filter(({ url, headers }) => url.origin === HOST && headers.has("authorization"))).toEqual([]);
});

test("what does not fit is deleted from the storage", async () => {
  const { cookie } = await login("editor");
  for (const bytes of [fileOf("html", 5000), fileOf("mp4", 4000)]) {
    const { data } = await announce(cookie, { name: "clip.mp4", mime: "video/mp4", size: 5000 });
    files.set(data.path, bytes);
    expect((await finish(data.id, cookie)).status).toBe(422);
    expect(files.has(data.path)).toBe(false);
    expect(await db.first(sql`select status, url from uploads where id = ${data.id}`)).toEqual({ status: "pending", url: null });
  }
});

test("a storage that fails is an error of ours, and nothing gets lost", async () => {
  const { cookie } = await login("editor");
  const { data } = await announce(cookie, { name: "clip.mp4", mime: "video/mp4", size: 5000 });
  files.set(data.path, fileOf("mp4", 5000));
  vi.stubGlobal("fetch", async () => Response.json({ error: { code: "store_suspended" } }, { status: 403 }));
  const answer = await finish(data.id, cookie);
  expect(answer.status).toBe(500);
  expect(JSON.stringify(answer.error)).not.toMatch(/suspended|vercel/i);
  vi.stubGlobal("fetch", service);
  expect((await finish(data.id, cookie)).status).toBe(200);
});

test("nothing to delete asks nobody", async () => {
  await storage().remove([]);
  expect(requests).toEqual([]);
});
