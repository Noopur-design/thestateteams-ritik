import { existsSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterAll, expect, test, vi } from "vitest";
import { MOST_BYTES, typeOf } from "@/lib/cms/upload-rules";
import { closeDb, db, login, sql } from "../helpers";
import { announce, fileOf, finish, load, send, starts, upload, makeFolder } from "./files";

/** Bytes that are free on the disk, or undefined for the real number */
let free: number | undefined;
vi.mock("node:fs/promises", async (original) => {
  const real = await original<typeof import("node:fs/promises")>();
  return { ...real, statfs: async (folder: string) => (free === undefined ? real.statfs(folder) : { bavail: free, bsize: 1 }) };
});

const folder = makeFolder();
afterAll(closeDb);

test("the type comes from the content", () => {
  const types = Object.fromEntries(Object.entries(starts).map(([kind, bytes]) => [kind, typeOf(bytes)]));
  expect(types).toEqual({
    mp4: "video/mp4",
    mov: "video/quicktime",
    oldMov: "video/quicktime",
    webm: "video/webm",
    jpg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    gif: "image/gif",
    ...{ mkv: undefined, avif: undefined, heic: undefined, m4a: undefined, svg: undefined, html: undefined, pdf: undefined },
  });
  expect(typeOf(new Uint8Array())).toBeUndefined();
});

test("a video is sent, checked and handed to visitors", async () => {
  const { cookie, id: userId } = await login("editor");
  const bytes = fileOf("mp4", 600_000);
  const started = await announce(cookie, { name: "My clip.mp4", mime: "video/mp4", size: bytes.length });
  expect(started).toMatchObject({ status: 201, data: { way: "server" } });
  const { id } = started.data;
  const { path: name } = (await db.first<{ path: string }>(sql`select path from uploads where id = ${id}`))!;
  expect(name).toMatch(/^[0-9a-f]{32}\.mp4$/);

  expect((await finish(id, cookie)).error.code).toBe("not_arrived");
  expect((await send(id, bytes, cookie)).status).toBe(204);
  // Nobody can load a file before it was checked
  expect([(await load(name)).status, (await load(`${name}.part`)).status]).toEqual([404, 404]);
  expect(await finish(id, cookie)).toMatchObject({ status: 200, data: { url: `/files/${name}` } });
  // The same again, as after a lost answer
  expect((await finish(id, cookie)).data.url).toBe(`/files/${name}`);
  expect((await send(id, bytes, cookie)).status).toBe(409);

  const response = await load(name);
  expect(response.status).toBe(200);
  expect(Buffer.from(await response.arrayBuffer()).equals(bytes)).toBe(true);
  expect(Object.fromEntries(response.headers)).toMatchObject({
    "content-type": "video/mp4",
    "x-content-type-options": "nosniff",
    "content-disposition": `inline; filename="${name}"`,
    "accept-ranges": "bytes",
  });
  expect(await db.rows(sql`select event, text from audit_log where user_id = ${userId}`)).toEqual([
    { event: "uploads.added", text: 'Uploaded the file "My clip.mp4"' },
  ]);
});

test("parts of a file, as players ask for them", async () => {
  const { cookie } = await login("owner");
  const bytes = fileOf("webm", 1000);
  const { data } = await upload(cookie, bytes, "video/webm");
  const name = path.basename(data.url);
  const part = async (range: string) => {
    const response = await load(name, { range });
    return [response.status, response.headers.get("content-range"), Buffer.from(await response.arrayBuffer())] as const;
  };
  expect(await part("bytes=0-1")).toEqual([206, "bytes 0-1/1000", bytes.subarray(0, 2)]);
  expect(await part("bytes=900-")).toEqual([206, "bytes 900-999/1000", bytes.subarray(900)]);
  expect(await part("bytes=990-5000")).toEqual([206, "bytes 990-999/1000", bytes.subarray(990)]);
  expect(await part("bytes=-10")).toEqual([206, "bytes 990-999/1000", bytes.subarray(990)]);
  expect(await part("bytes=-5000")).toEqual([206, "bytes 0-999/1000", bytes]);
  expect((await part("bytes=1000-")).slice(0, 2)).toEqual([416, "bytes */1000"]);
  expect((await part("bytes=5-2")).slice(0, 2)).toEqual([416, "bytes */1000"]);
  expect((await part("bytes=-0")).slice(0, 2)).toEqual([416, "bytes */1000"]);
  // What we do not understand gets the whole file, as the standard says
  expect((await part("bytes=0-1,5-6"))[0]).toBe(200);
  expect((await part("pages=1-2"))[0]).toBe(200);
  const head = await load(name, {}, "HEAD");
  expect([head.status, head.headers.get("content-type"), await head.text()]).toEqual([200, "video/webm", ""]);
  expect((await load(name, { "if-none-match": head.headers.get("etag")! })).status).toBe(304);
});

test("no name leads out of the folder", async () => {
  writeFileSync(path.join(folder, "secret.txt"), "secret");
  const names = ["secret.txt", "../package.json", "..%2f..%2fpackage.json", "/etc/passwd", `${"a".repeat(32)}.html`, `${"a".repeat(32)}.mp4\0.txt`, "", "."];
  for (const name of names) expect((await load(name)).status, name).toBe(404);
  expect((await load(`${"a".repeat(32)}.mp4`)).status).toBe(404);
});

test("what is no video or picture is refused and deleted", async () => {
  const { cookie, id: userId } = await login("editor");
  for (const mime of ["image/svg+xml", "text/html", "application/pdf", "image/avif", "", "constructor"])
    expect(await announce(cookie, { name: "a.mp4", mime, size: 10 }), mime).toMatchObject({ status: 422, error: { message: expect.stringContaining("MP4") } });
  // A name and a type that lie
  for (const kind of ["html", "svg", "png", "mkv", "mov"] as const) {
    const answer = await upload(cookie, fileOf(kind), "video/mp4");
    expect(answer, kind).toMatchObject({ status: 422, error: { code: "invalid" } });
    const { path: name, status } = (await db.first<{ path: string; status: string }>(sql`select path, status from uploads where id = ${answer.id}`))!;
    expect([status, existsSync(path.join(folder, name)), existsSync(path.join(folder, `${name}.part`))]).toEqual(["pending", false, false]);
  }
  expect(await db.rows(sql`select distinct event from audit_log where user_id = ${userId}`)).toEqual([{ event: "uploads.refused" }]);
});

test("sizes are limited, and nobody can send more than announced", async () => {
  const { cookie } = await login("editor");
  const ask = (mime: string, size: number) => announce(cookie, { name: "a", mime, size });
  expect((await ask("video/mp4", MOST_BYTES.video)).status).toBe(201);
  expect((await ask("video/mp4", MOST_BYTES.video + 1)).error.message).toContain("The most is 300 MB");
  expect((await ask("image/png", MOST_BYTES.image)).status).toBe(201);
  expect((await ask("image/png", MOST_BYTES.image + 1)).error.message).toContain("The most is 10 MB");
  expect((await ask("image/png", 0)).status).toBe(422);
  expect((await ask("image/png", -5)).status).toBe(422);
  expect((await ask("image/png", 1.5)).status).toBe(422);

  const { data } = await ask("video/mp4", 1000);
  const before = readdirSync(folder).length;
  expect((await send(data.id, fileOf("mp4", 1001), cookie)).status).toBe(422);
  expect((await send(data.id, fileOf("mp4", 999), cookie)).error.code).toBe("not_complete");
  expect((await send(data.id, null, cookie)).error.code).toBe("not_complete");
  // Nothing of it stays
  expect(readdirSync(folder).length).toBe(before);
  // And after that the whole file is still welcome
  expect((await send(data.id, fileOf("mp4", 1000), cookie)).status).toBe(204);
  expect((await finish(data.id, cookie)).status).toBe(200);
});

test("only people who may change the site upload, and only their own files", async () => {
  const file = { name: "a.png", mime: "image/png", size: 100 };
  expect((await announce(undefined, file)).status).toBe(401);
  expect((await announce((await login("viewer")).cookie, file)).status).toBe(403);
  expect((await announce((await login("accounts")).cookie, file)).status).toBe(403);
  expect((await announce((await login("owner", { hasMfa: false })).cookie, file)).status).toBe(403);
  const [editor, other, viewer] = [await login("editor"), await login("owner"), await login("viewer")];
  const { data } = await announce(editor.cookie, file);
  const bytes = fileOf("png", 100);
  expect((await send(data.id, bytes)).status).toBe(401);
  expect((await send(data.id, bytes, viewer.cookie)).status).toBe(403);
  expect((await send(data.id, bytes, other.cookie)).status).toBe(404);
  expect((await send(data.id, bytes, editor.cookie)).status).toBe(204);
  expect((await finish(data.id, viewer.cookie)).status).toBe(403);
  expect((await finish(data.id, other.cookie)).status).toBe(404);
  expect((await finish("not-an-id", editor.cookie)).status).toBe(422);
});

test("one account cannot fill the storage in a day", async () => {
  const { cookie, id } = await login("editor");
  await db.run(sql`insert into uploads (path, name, mime, size, user_id) values ('today', 'a', 'video/mp4', 4900000000, ${id})`);
  await db.run(
    sql`insert into uploads (path, name, mime, size, user_id, created_at) values ('long-ago', 'a', 'video/mp4', 4900000000, ${id}, now() - interval '2 days')`,
  );
  expect((await announce(cookie, { name: "a", mime: "video/mp4", size: 90e6 })).status).toBe(201);
  const refused = await announce(cookie, { name: "a", mime: "video/mp4", size: 90e6 });
  expect([refused.status, refused.error.message]).toEqual([429, expect.stringContaining("tomorrow")]);
  // Others can go on
  expect((await announce((await login("editor")).cookie, { name: "a", mime: "video/mp4", size: 90e6 })).status).toBe(201);
});

test("on Vercel without a Blob store it says what is missing", async () => {
  process.env.VERCEL = "1";
  try {
    const { status, error } = await announce((await login("editor")).cookie, { name: "a", mime: "video/mp4", size: 100 });
    expect([status, error.code, error.message]).toEqual([503, "no_storage", expect.stringContaining("Blob store")]);
  } finally {
    delete process.env.VERCEL;
  }
});

test("the demo has no files on the server", async () => {
  const url = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;
  try {
    expect((await load(`${"a".repeat(32)}.mp4`)).status).toBe(404);
    expect((await announce(undefined, { name: "a", mime: "video/mp4", size: 100 })).error.code).toBe("not_connected");
  } finally {
    process.env.DATABASE_URL = url;
  }
});

test("the last space of the disk belongs to the database", async () => {
  const { cookie } = await login("editor");
  const file = { name: "Large.mp4", mime: "video/mp4", size: 200e6 };
  free = 3.1e9;
  expect((await announce(cookie, file)).error.message).toContain("The disk of the server is nearly full");
  expect(await db.rows(sql`select 1 from uploads where name = 'Large.mp4'`)).toEqual([]);
  free = 3.3e9;
  expect((await announce(cookie, file)).status).toBe(201);
  free = undefined;
});
