import { existsSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { GET as daily } from "@/app/api/cron/daily/route";
import { queue } from "@/lib/server/jobs";
import { count } from "@/lib/server/limits";
import { startSession } from "@/lib/server/sessions";
import { call, closeDb, db, login, sql } from "../helpers";
import { announce, fileOf, send, upload, makeFolder } from "./files";

const folder = makeFolder();
// Left by other tests, with files in other folders
beforeAll(() => db.run(sql`delete from uploads`));
afterAll(closeDb);

const run = () => call(daily, { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
const isThere = (name: string) => existsSync(path.join(folder, name));
const picture = async (cookie: string) => {
  const { id, data } = await upload(cookie, fileOf("png", 100), "image/png");
  return { id, url: data.url as string, name: path.basename(data.url) };
};
const put = (state: "draft" | "live", key: string, value: unknown) =>
  db.run(sql`insert into site_parts (state, key, value) values (${state}, ${key}, ${JSON.stringify(value)})
    on conflict (state, key) do update set value = excluded.value`);

test("only the hosting can start it", async () => {
  expect((await call(daily)).status).toBe(401);
  expect((await call(daily, { headers: { authorization: "Bearer wrong" } })).status).toBe(401);
  expect((await call(daily, { cookie: (await login("owner")).cookie })).status).toBe(401);
  const secret = process.env.CRON_SECRET;
  delete process.env.CRON_SECRET;
  expect((await call(daily, { headers: { authorization: "Bearer undefined" } })).status).toBe(401);
  process.env.CRON_SECRET = secret;
});

test("deletes what has expired, and nothing else", async () => {
  await run();
  const { id } = await login("editor");
  const old = await startSession(db, id, "active", {});
  await db.run(sql`update sessions set expires_at = now() - interval '1 minute' where id = ${old.id}`);
  await db.run(sql`
    insert into user_tokens (token_hash, user_id, purpose, expires_at)
    values ('\\x01', ${id}, 'reset', now() - interval '1 minute'), ('\\x02', ${id}, 'reset', now() + interval '1 hour')`);
  await count(db, "old", "a", { max: 1, per: -1 });
  await count(db, "new", "a", { max: 1, per: 60 });
  await db.run(sql`
    insert into idempotency_keys (key, request_hash, created_at)
    values ('old', '\\x00', now() - interval '3 days'), ('new', '\\x00', now() - interval '1 day')`);
  await db.run(sql`alter table jobs disable trigger jobs_touch`);
  await db.run(sql`
    insert into jobs (kind, payload, status, updated_at) values ('email', '{}', 'done', now() - interval '15 days'), ('email', '{}', 'done', now() - interval '13 days'),
      ('email', '{}', 'dead', now() - interval '15 days')`);
  await db.run(sql`alter table jobs enable trigger jobs_touch`);
  await queue(db, "forward", { name: "Test" });
  await db.run(sql`
    insert into leads (id, name, deleted_at) values ('gone', 'A', now() - interval '91 days'), ('bin', 'B', now() - interval '89 days'), ('kept', 'C', null)`);

  const answer = await run();
  expect(answer).toMatchObject({ status: 200, data: { jobs: 1, sessions: 1, links: 1, answers: 1, doneJobs: 1, enquiries: 1 } });
  expect((await db.rows<{ id: string }>(sql`select id from leads order by id`)).map(({ id }) => id)).toEqual(["bin", "kept"]);
  expect((await db.rows(sql`select id from sessions where user_id = ${id}`)).length).toBe(1);
  expect((await db.rows(sql`select key from rate_limits where key like 'new:%' or key like 'old:%'`)).length).toBe(1);
  // A second run on the same day has nothing to do
  expect((await run()).data).toMatchObject({ jobs: 0, sessions: 0, links: 0, answers: 0, doneJobs: 0, enquiries: 0 });
});

test("uploads that were never finished go after a day", async () => {
  const { cookie } = await login("editor");
  const start = async (age: string) => {
    const { data } = await announce(cookie, { name: "a.png", mime: "image/png", size: 100 });
    await send(data.id, fileOf("png", 100), cookie);
    const row = await db.first<{ path: string }>(sql`update uploads set created_at = now() - ${age}::interval where id = ${data.id} returning path`);
    return `${row!.path}.part`;
  };
  const [old, fresh] = [await start("25 hours"), await start("23 hours")];
  expect((await run()).data.halfUploads).toBe(1);
  expect([isThere(old), isThere(fresh)]).toEqual([false, true]);
});

test("files go 30 days after nothing needs them any more", async () => {
  const { cookie } = await login("editor");
  const [draft, live, version, review, unused] = await Promise.all([1, 2, 3, 4, 5].map(() => picture(cookie)));
  await put("draft", "media", [{ id: "a", src: draft.url }]);
  // With Vercel Blob the address starts with another server, but the name is the same
  await put("live", "media", [{ id: "b", src: `https://abc.public.blob.vercel-storage.com/${live.name}` }]);
  await put("live", "reviews", [{ id: "c", photo: review.url }]);
  await db.run(sql`insert into site_versions (author, changes) values ('Test', ${JSON.stringify({ media: [{ id: "d", poster: version.url }] })})`);
  const all = [draft, live, version, review, unused];
  const there = () => all.map(({ name }) => isThere(name));
  const later = (days: number) => db.run(sql`update uploads set unused_since = unused_since - make_interval(days => ${days})`);

  expect((await run()).data.unusedFiles).toBe(0);
  await later(29);
  expect((await run()).data.unusedFiles).toBe(0);
  // Somebody uses it again, and the days start anew after that
  await put("draft", "extra", unused.url);
  await run();
  await db.run(sql`delete from site_parts where key = 'extra'`);
  await run();
  await later(29);
  await run();
  expect(there()).toEqual([true, true, true, true, true]);
  await later(2);
  expect((await run()).data.unusedFiles).toBe(1);
  expect(there()).toEqual([true, true, true, true, false]);
  expect(await db.rows(sql`select id from uploads where id = ${unused.id}`)).toEqual([]);
});

test("a step that fails does not stop the others", async () => {
  await db.run(sql`insert into uploads (path, name, mime, size, created_at) values ('no-such-name', 'a', 'video/mp4', 1, now() - interval '2 days')`);
  await db.run(sql`insert into leads (id, name, deleted_at) values ('late', 'A', now() - interval '91 days')`);
  const lines = vi.spyOn(console, "info");
  const { status, error } = await run();
  expect([status, error.message, error.details.enquiries]).toEqual([500, "These steps failed: halfUploads", 1]);
  expect(lines.mock.calls.filter(([line]) => String(line).includes("The daily job is done")).length).toBe(1);
  lines.mockRestore();
  await db.run(sql`delete from uploads where path = 'no-such-name'`);
});
