import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ApiFailure } from "@/lib/admin/api";
import { sendFile } from "@/lib/cms/send-file";
import { fileOf } from "./files";

/** The side of the browser: our API and Vercel Blob are played here */
const ID = "11111111-1111-4111-8111-111111111111";
const ADDRESS = "https://teststore.public.blob.vercel-storage.com/a.mp4";
const TOKEN = "vercel_blob_client_teststore_abc";
type Request = { method: string; path: string; headers: Headers; body: unknown };
let requests: Request[];
let blob: (request: Request) => Response;

beforeEach(() => {
  requests = [];
  blob = () => Response.json({ url: ADDRESS, pathname: "a.mp4", etag: "1" });
  vi.stubGlobal("fetch", async (input: string, init: RequestInit = {}) => {
    init.signal?.throwIfAborted();
    const { host, pathname, search } = new URL(input, "https://clipbomber.test");
    const request = { method: init.method ?? "GET", path: pathname + search, headers: new Headers(init.headers), body: init.body };
    requests.push(request);
    if (host === "vercel.com") return blob(request);
    if (pathname === "/api/v1/uploads") return Response.json({ data: { id: ID, way: "blob", path: "a.mp4", token: TOKEN } }, { status: 201 });
    return Response.json({ data: { url: ADDRESS } });
  });
});
afterEach(() => vi.unstubAllGlobals());

const file = (kind: Parameters<typeof fileOf>[0], size: number, name = "clip.mp4") => new File([new Uint8Array(fileOf(kind, size))], name);

test("announces the file, sends it straight to the storage and has it checked", async () => {
  const progress = vi.fn();
  // The device says nothing about the type, so the content decides
  expect(await sendFile(file("mov", 5000, "IMG_1.mp4"), { onProgress: progress })).toBe(ADDRESS);
  const [start, put, complete] = requests;
  expect([start.path, JSON.parse(String(start.body))]).toEqual(["/api/v1/uploads", { name: "IMG_1.mp4", mime: "video/quicktime", size: 5000 }]);
  expect(start.headers.get("idempotency-key")).toMatch(/^[\w-]{36}$/);
  expect([put.method, put.path]).toEqual(["PUT", "/api/blob/?pathname=a.mp4"]);
  expect(Object.fromEntries(put.headers)).toMatchObject({
    authorization: `Bearer ${TOKEN}`,
    "x-content-type": "video/quicktime",
    "x-vercel-blob-access": "public",
  });
  expect([complete.method, complete.path]).toEqual(["POST", `/api/v1/uploads/${ID}/complete`]);
  expect(progress).toHaveBeenLastCalledWith(1);
});

test("a large file goes in pieces", async () => {
  blob = ({ headers }) =>
    Response.json(
      { create: { uploadId: "u", key: "k" }, upload: { etag: "1" }, complete: { url: ADDRESS, pathname: "a.mp4", etag: "1" } }[headers.get("x-mpu-action")!],
    );
  expect(await sendFile(file("mp4", 21e6))).toBe(ADDRESS);
  const actions = requests.map(({ headers }) => headers.get("x-mpu-action")).filter(Boolean);
  expect(actions).toEqual(["create", "upload", "upload", "upload", "complete"]);
});

test("what would be refused is not sent at all", async () => {
  const messageFor = (bad: Blob) => sendFile(bad).then(String, (error: ApiFailure) => error.message);
  expect(await messageFor(file("html", 100))).toContain("MP4, MOV or WebM");
  expect(await messageFor(file("png", 10_000_001))).toContain("The most is 10 MB");
  expect(await messageFor(new File([], "a.mp4"))).toBe("This file is empty.");
  expect(requests).toEqual([]);
});

test("says why the storage did not take a file", async () => {
  blob = () => Response.json({ error: { code: "store_suspended" } }, { status: 403 });
  await expect(sendFile(file("mp4", 5000))).rejects.toMatchObject({ code: "storage_refused", message: expect.stringContaining("Vercel account") });
});

test("stops when it is told to", async () => {
  const abort = new AbortController();
  blob = () => {
    abort.abort();
    throw new DOMException("Aborted", "AbortError");
  };
  await expect(sendFile(file("mp4", 5000), { signal: abort.signal })).rejects.toThrow(/abort/i);
  // It is not checked, and so it never gets an address
  expect(requests.some(({ path }) => path.endsWith("/complete"))).toBe(false);
});
