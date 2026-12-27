import { afterAll, expect, test } from "vitest";
import { z } from "zod";
import { GET as me } from "@/app/api/v1/auth/me/route";
import { reply, route } from "@/lib/server/http";
import { networkOf } from "@/lib/server/limits";
import { call, closeDb, db, login, sql } from "./helpers";

afterAll(closeDb);

const echo = route({ name: "test.echo", about: "", access: "public", body: z.strictObject({ text: z.string().max(5) }) }, async ({ body }) => body);

test("nobody gets in without a session", async () => {
  expect((await call(me)).status).toBe(401);
  expect((await call(me, { cookie: "__Host-clipbomber=made-up" })).status).toBe(401);
  const { cookie, email } = await login("editor");
  const answer = await call(me, { cookie });
  expect(answer).toMatchObject({ status: 200, data: { email, role: "editor", state: "active" } });
  expect(answer.headers.get("cache-control")).toBe("no-store");
});

test("roles open only their own part, and a change holds at once", async () => {
  const office = route({ name: "test.office", about: "", access: { area: "office" } }, async () => ({ ok: true }));
  const change = route({ name: "test.change", about: "", access: { area: "office", write: true } }, async () => ({ ok: true }));
  const status = async (role: "owner" | "editor" | "accounts" | "viewer", handler: typeof office | typeof change) =>
    (await call(handler, { method: "POST", cookie: (await login(role)).cookie })).status;
  expect([await status("owner", office), await status("accounts", office), await status("viewer", office), await status("editor", office)]).toEqual([
    200, 200, 200, 403,
  ]);
  expect([await status("accounts", change), await status("viewer", change), await status("editor", change)]).toEqual([200, 403, 403]);

  const user = await login("accounts");
  await db.run(sql`update users set role = 'editor' where id = ${user.id}`);
  expect((await call(office, { cookie: user.cookie })).status).toBe(403);
  await db.run(sql`update users set is_active = false where id = ${user.id}`);
  expect((await call(office, { cookie: user.cookie })).status).toBe(401);
  expect((await call(office, { cookie: (await login("owner", { hasMfa: false })).cookie })).error.code).toBe("mfa_needed");
});

test("bad requests are refused with one form of answer", async () => {
  const post = (body: unknown, headers?: Record<string, string>) => call(echo, { method: "POST", body, headers });
  expect(await post({ text: "hi" })).toMatchObject({ status: 200, data: { text: "hi" } });
  expect(await post({ text: "too long" })).toMatchObject({
    status: 422,
    error: { code: "invalid", fields: { text: expect.any(String) }, requestId: expect.any(String) },
  });
  expect((await post({ text: "hi", role: "owner" })).status).toBe(422);
  expect((await post("{")).status).toBe(400);
  expect((await post({ text: "hi" }, { "content-type": "text/plain" })).status).toBe(415);
  expect((await post(`{"text":"${"x".repeat(70_000)}"}`)).status).toBe(413);
  expect((await post("[".repeat(50) + "]".repeat(50))).status).toBe(400);
  expect((await post({ text: "hi" }, { origin: "https://evil.test" })).error.code).toBe("wrong_origin");
  expect((await post({ text: "hi" }, { "sec-fetch-site": "cross-site" })).error.code).toBe("wrong_origin");
});

test("errors inside say nothing about the inside", async () => {
  const broken = route({ name: "test.broken", about: "", access: "public" }, ({ db }) => db.rows(sql`select * from secret_table`));
  const { status, error } = await call(broken);
  expect(status).toBe(500);
  expect(JSON.stringify(error)).not.toMatch(/secret_table|select/);
});

test("too many requests have to wait", async () => {
  const slow = route({ name: "test.slow", about: "", access: "public", limits: [{ by: "ip", max: 2, per: 60 }] }, async () => ({ ok: true }));
  const from = (ip: string) => call(slow, { ip });
  expect([(await from("1.1.1.1")).status, (await from("1.1.1.1")).status]).toEqual([200, 200]);
  const third = await from("1.1.1.1");
  expect(third.status).toBe(429);
  expect(Number(third.headers.get("retry-after"))).toBeGreaterThan(0);
  expect((await from("2.2.2.2")).status).toBe(200);
  expect(JSON.stringify(await db.rows(sql`select key from rate_limits`))).not.toContain("1.1.1.1");
});

test("a request that arrives twice acts once", async () => {
  let runs = 0;
  const create = route({ name: "test.once", about: "", access: "public", isOnce: true, body: z.strictObject({ n: z.number() }) }, async ({ body }) => {
    runs++;
    return reply({ made: body.n }, { status: 201 });
  });
  const send = (n: number, key: string) => call(create, { method: "POST", body: { n }, headers: { "idempotency-key": key }, ip: "3.3.3.3" });
  const [first, second] = await Promise.all([send(1, "0123456789abcdef"), send(1, "0123456789abcdef")]);
  expect([first.status, second.status, first.data, second.data, runs]).toEqual([201, 201, { made: 1 }, { made: 1 }, 1]);
  expect((await send(2, "0123456789abcdef")).error.code).toBe("key_used");
  expect((await send(2, "short")).status).toBe(400);
});

test("values never become SQL", async () => {
  const evil = "'; drop table users; --";
  expect((await db.first<{ text: string }>(sql`select ${evil}::text as text`))?.text).toBe(evil);
  expect(await db.rows(sql`select id from users where email = ${evil} or ${sql`name = ${evil}`}`)).toEqual([]);
});

test("a database that is away is no mistake of ours, so the panel tries again", async () => {
  for (const error of [
    new Error("timeout exceeded when trying to connect"),
    new Error("Connection terminated unexpectedly"),
    Object.assign(new Error(), { code: "57P03" }),
  ]) {
    const broken = route({ name: "test.away", about: "", access: "public" }, () => Promise.reject(error));
    expect((await call(broken)).status).toBe(503);
  }
});

test("all addresses of one IPv6 connection count together", () => {
  expect(networkOf("2001:db8:1:1::1")).toBe(networkOf("2001:0db8:0001:0001:ffff::9"));
  expect(networkOf("2001:db8::1")).toBe("2001:db8:0:0");
  expect(networkOf("2001:db8:1:2::1")).not.toBe(networkOf("2001:db8:1:1::1"));
  expect(networkOf("10.1.2.3")).toBe("10.1.2.3");
});
