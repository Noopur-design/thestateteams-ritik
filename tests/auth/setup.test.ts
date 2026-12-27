import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { POST as setup } from "@/app/api/v1/auth/setup/route";
import { GET as me } from "@/app/api/v1/auth/me/route";
import { GET as list } from "@/app/api/v1/users/route";
import { call, closeDb, db, sql } from "../helpers";
import { cookiesOf, events, PASSWORD, stubFetch } from "./helpers";

beforeAll(async () => {
  // The other files leave accounts behind
  await db.run(sql`delete from users`);
  stubFetch();
});
afterAll(async () => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  await closeDb();
});

const CODE = "setup-code-for-tests";
const send = (body: object = {}, ip?: string) =>
  call(setup, { method: "POST", ip, body: { code: CODE, name: "Test Person", email: "First@Example.com", password: PASSWORD, ...body } });

test("the first account needs the setup code and a good password", async () => {
  expect(await send({ code: "something else" })).toMatchObject({ status: 422, error: { fields: { code: expect.any(String) } } });
  expect(await send({ password: "too short" })).toMatchObject({ status: 422, error: { fields: { password: expect.any(String) } } });
  expect((await send({ email: "nonsense" })).error.fields.email).toBeTruthy();
  vi.stubEnv("SETUP_CODE", "");
  expect(await send({ code: "x" })).toMatchObject({ status: 503, error: { code: "not_configured" } });
  vi.stubEnv("SETUP_CODE", "short");
  expect((await send({ code: "short" })).status).toBe(503);
  vi.unstubAllEnvs();
  expect(await db.rows(sql`select id from users`)).toEqual([]);
  expect(JSON.stringify(await events("auth.setup_failed"))).not.toContain("something else");
});

test("guessing the setup code is limited", async () => {
  const tries = [];
  for (let i = 0; i < 11; i++) tries.push((await send({ code: `guess ${i}` }, "9.9.9.9")).status);
  expect(tries.slice(0, 10).every((status) => status === 422)).toBe(true);
  expect(tries[10]).toBe(429);
});

test("two requests at once make one owner, who has to set up the second step before anything else", async () => {
  const answers = await Promise.all([send(), send({ email: "second@example.com" }), send({ email: "third@example.com" })]);
  expect(answers.map(({ status }) => status).sort()).toEqual([201, 409, 409]);
  expect(await db.rows(sql`select role from users`)).toEqual([{ role: "owner" }]);
  expect((await send()).error.code).toBe("already_set_up");

  const cookie = cookiesOf(answers.find(({ status }) => status === 201)!);
  expect((await call(me, { cookie })).data).toMatchObject({ role: "owner", hasMfa: false, state: "active" });
  expect((await call(list, { cookie })).error.code).toBe("mfa_needed");
});
