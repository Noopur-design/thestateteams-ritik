import { afterAll, beforeEach, expect, test, vi } from "vitest";
import { POST as login } from "@/app/api/v1/auth/login/route";
import { POST as logout } from "@/app/api/v1/auth/logout/route";
import { GET as me } from "@/app/api/v1/auth/me/route";
import { POST as code } from "@/app/api/v1/auth/mfa/route";
import { POST as disable } from "@/app/api/v1/auth/mfa/disable/route";
import { POST as enable } from "@/app/api/v1/auth/mfa/enable/route";
import { POST as setupApp } from "@/app/api/v1/auth/mfa/setup/route";
import { GET as sessions } from "@/app/api/v1/auth/sessions/route";
import { call, closeDb, db, sql } from "../helpers";
import { codeOf, cookiesOf, emailsTo, events, newEmail, person, PASSWORD, stubFetch, withSecondStep } from "./helpers";

beforeEach(() => void stubFetch());
afterAll(async () => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  await closeDb();
});

const enter = (email: string, password = PASSWORD, more: Partial<Parameters<typeof call>[1]> = {}) =>
  call(login, { method: "POST", body: { email, password }, ...more });
const type = (cookie: string, typed: string) => call(code, { method: "POST", cookie, body: { code: typed } });

test("the right password opens a new session with a safe cookie", async () => {
  const { email, cookie: old } = await person();
  const answer = await enter(` ${email.toUpperCase()} `, PASSWORD, { cookie: old });
  expect(answer).toMatchObject({ status: 200, data: { state: "active" } });
  for (const cookie of answer.headers.getSetCookie())
    expect(cookie).toMatch(/^__Host-clipbomber(-known)?=[\w.-]+; Path=\/; HttpOnly; Secure; SameSite=Strict; Max-Age=\d+$/);
  expect((await call(me, { cookie: cookiesOf(answer) })).data.email).toBe(email);
  // The session that this browser had before is over
  expect((await call(me, { cookie: old })).status).toBe(401);
  const token = cookiesOf(answer).split(/[=;]/)[1];
  expect(JSON.stringify(await db.rows(sql`select encode(token_hash, 'escape') as hash, * from sessions`))).not.toContain(token);
});

test("every wrong login gets the same answer, in about the same time", async () => {
  const known = await person();
  const off = await person("editor", { isActive: false });
  const { email: invited } = await person();
  await db.run(sql`update users set password_hash = null where email = ${invited}`);
  const timed = async (email: string, password: string) => {
    const start = performance.now();
    const { status, error, headers } = await enter(email, password);
    return { ms: performance.now() - start, answer: { status, code: error.code, message: error.message, cookies: headers.getSetCookie() } };
  };
  await timed(newEmail(), "warm up the hash");
  const tries = [
    await timed(newEmail(), PASSWORD),
    await timed(known.email, "not the password"),
    await timed(off.email, PASSWORD),
    await timed(invited, PASSWORD),
  ];
  for (const { answer } of tries) expect(answer).toEqual({ status: 401, code: "wrong_login", message: expect.any(String), cookies: [] });
  expect(new Set(tries.map(({ answer }) => answer.message)).size).toBe(1);
  // Each of them has worked out a hash, which takes most of the time
  const times = tries.map(({ ms }) => ms);
  expect(Math.min(...times)).toBeGreaterThan(Math.max(...times) / 4);
});

test("failures are written down without what was typed", async () => {
  await enter("my secret password@example.com", "another secret");
  const { email, id } = await person();
  await enter(email, "third secret");
  const failed = await events("auth.login_failed");
  expect(JSON.stringify(failed)).not.toMatch(/secret|@/);
  expect(failed.at(-1)?.details).toEqual({ why: "password", account: id });
});

test("guessing is limited for each account and address, for each account, and for each address", async () => {
  const { email } = await person();
  const statuses = [];
  for (let i = 0; i < 7; i++) statuses.push((await enter(email, "wrong password", { ip: "7.7.7.1" })).status);
  expect(statuses).toEqual([401, 401, 401, 401, 401, 401, 429]);
  // Now also the right password has to wait there, but not somewhere else
  expect((await enter(email, PASSWORD, { ip: "7.7.7.1" })).status).toBe(429);
  expect((await enter(email, PASSWORD, { ip: "7.7.7.2" })).status).toBe(200);

  const other = await person();
  let last = 0;
  for (let i = 0; i < 61; i++) last = (await enter(other.email, "wrong password")).status;
  expect(last).toBe(429);

  for (let i = 0; i < 31; i++) last = (await enter(newEmail(), "wrong password", { ip: "7.7.7.3" })).status;
  expect(last).toBe(429);
}, 60_000);

test("strangers who know the address cannot lock out a browser that was logged in before", async () => {
  const { email } = await person();
  const known = cookiesOf(await enter(email))
    .split("; ")
    .find((cookie) => cookie.includes("-known"));
  for (let i = 0; i < 61; i++) await enter(email, "wrong password");
  expect((await enter(email)).status).toBe(429);
  expect((await enter(email, PASSWORD, { cookie: known })).status).toBe(200);
  // Guessing with such a browser is limited as well, and it opens no other account
  let last = 0;
  for (let i = 0; i < 21; i++) last = (await enter(email, "wrong password", { cookie: known })).status;
  expect(last).toBe(429);
}, 60_000);

test("a success forgets the wrong tries before it", async () => {
  const { email } = await person();
  for (let round = 0; round < 2; round++) {
    for (let i = 0; i < 5; i++) await enter(email, "wrong password", { ip: "7.7.8.1" });
    expect((await enter(email, PASSWORD, { ip: "7.7.8.1" })).status).toBe(200);
  }
});

test("with a second step, the password alone opens nothing", async () => {
  const { email, cookie } = await person("owner", { hasMfa: false });
  const { secret, codes } = await withSecondStep(cookie);
  expect(codes).toHaveLength(10);
  const first = await enter(email);
  expect(first.data).toEqual({ state: "pending" });
  const pending = cookiesOf(first);
  expect((await call(sessions, { cookie: pending })).error.code).toBe("code_missing");

  // The code that was used for the setup does not work a second time
  expect((await type(pending, codeOf(secret))).status).toBe(422);
  const answer = await type(pending, codeOf(secret, 1));
  expect(answer).toMatchObject({ status: 200, data: { state: "active" } });
  expect((await call(sessions, { cookie: cookiesOf(answer) })).status).toBe(200);
  // The pending session was replaced, not made stronger
  expect((await call(me, { cookie: pending })).status).toBe(401);

  const again = cookiesOf(await enter(email));
  expect((await type(again, codeOf(secret, 1))).error.fields.code).toBeTruthy();
  expect((await type(again, "000000")).status).toBe(422);
  // Typed with capitals and without dashes
  expect((await type(again, codes[0].toUpperCase().replaceAll("-", " "))).status).toBe(200);
  expect((await type(cookiesOf(await enter(email)), codes[0])).status).toBe(422);
  expect(await events("auth.recovery_code")).toHaveLength(1);
});

test("one code at the same moment works once", async () => {
  const { email, cookie } = await person("editor");
  const { secret, codes } = await withSecondStep(cookie);
  const pending = await Promise.all([enter(email), enter(email)]);
  for (const typed of [codeOf(secret, 1), codes[3]]) {
    const answers = await Promise.all(pending.map((answer) => type(cookiesOf(answer), typed)));
    expect(answers.filter(({ status }) => status === 200)).toHaveLength(1);
    pending.splice(0, 2, ...(await Promise.all([enter(email), enter(email)])));
  }
});

test("wrong codes are limited, whatever the number of logins", async () => {
  const { email, cookie } = await person("editor");
  const { secret } = await withSecondStep(cookie);
  const statuses = [];
  for (let i = 0; i < 7; i++) statuses.push((await type(cookiesOf(await enter(email)), "123456")).status);
  expect(statuses).toEqual([422, 422, 422, 422, 422, 422, 429]);
  expect((await type(cookiesOf(await enter(email)), codeOf(secret, 1))).status).toBe(429);
  expect(JSON.stringify(await events("auth.code_failed"))).not.toContain("123456");
});

test("the second step needs the right code, the password and a ticket of the same account", async () => {
  const { id, cookie } = await person("editor");
  const { data } = await call(setupApp, { method: "POST", cookie });
  expect(data.link).toMatch(/^otpauth:\/\/totp\/ClipBomber/);
  expect(data.ticket).not.toContain(data.secret);
  const send = (body: object, by = cookie) =>
    call(enable, { method: "POST", cookie: by, body: { ticket: data.ticket, code: codeOf(data.secret), password: PASSWORD, ...body } });
  expect((await send({ code: "000000" })).error.fields.code).toBeTruthy();
  expect((await send({ password: "not the password" })).error.fields.password).toBeTruthy();
  expect((await send({}, (await person()).cookie)).error.code).toBe("setup_expired");
  expect((await send({ ticket: "made up" })).status).toBe(400);
  expect(await db.first(sql`select mfa_enabled_at, mfa_secret from users where id = ${id}`)).toEqual({ mfa_enabled_at: null, mfa_secret: null });

  expect((await send({})).status).toBe(200);
  const row = await db.first<{ mfa_secret: string }>(sql`select mfa_secret from users where id = ${id}`);
  expect(row?.mfa_secret).toMatch(/^enc:1:/);
});

test("the second step can move to another phone, and be switched off by everybody but owners", async () => {
  const { id, email, cookie } = await person("editor");
  const old = await withSecondStep(cookie);
  const elsewhere = cookiesOf(await type(cookiesOf(await enter(email)), codeOf(old.secret, 1)));
  const next = await withSecondStep(cookie);
  expect((await call(me, { cookie: elsewhere })).status).toBe(401);
  // The old phone and the old recovery codes are worth nothing now
  const pending = cookiesOf(await enter(email));
  expect((await type(pending, codeOf(old.secret, 1))).status).toBe(422);
  expect((await type(pending, old.codes[1])).status).toBe(422);

  const off = (body: object) => call(disable, { method: "POST", cookie, body: { password: PASSWORD, code: codeOf(next.secret, 1), ...body } });
  expect((await off({ password: "not the password" })).status).toBe(422);
  expect((await off({ code: "000000" })).status).toBe(422);
  expect((await off({})).status).toBe(200);
  expect(await db.first(sql`select mfa_secret from users where id = ${id}`)).toEqual({ mfa_secret: null });
  expect((await enter(email)).data.state).toBe("active");

  const owner = await person("owner");
  expect((await call(disable, { method: "POST", cookie: owner.cookie, body: { password: PASSWORD, code: "000000" } })).error.code).toBe("owner_needs_mfa");
});

test("a login from a new device sends one email", async () => {
  vi.stubEnv("RESEND_API_KEY", "key-for-tests");
  vi.stubEnv("EMAIL_FROM", "ClipBomber <test@example.com>");
  // The service is down, so the emails stay in the queue where the test can see them
  stubFetch((url) => new Response("", { status: url.includes("resend") ? 500 : 200 }));
  const { email } = await person();
  const headers = { "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Version/18.5 Mobile/15E148 Safari/604.1" };
  const cookies = cookiesOf(await enter(email, PASSWORD, { headers }));
  await vi.waitFor(async () => expect(await emailsTo(email)).toHaveLength(1));
  expect((await emailsTo(email))[0].text).toContain("Safari on iPhone");
  const known = cookies.split("; ").find((cookie) => cookie.includes("-known"));
  await enter(email, PASSWORD, { headers, cookie: known });
  expect(await emailsTo(email)).toHaveLength(1);
  vi.unstubAllEnvs();
});

test("logging out ends the session on the server as well", async () => {
  const { cookie } = await person();
  const answer = await call(logout, { method: "POST", cookie });
  expect(answer.status).toBe(204);
  expect(answer.headers.getSetCookie()[0]).toContain("Max-Age=0");
  expect((await call(me, { cookie })).status).toBe(401);
});
