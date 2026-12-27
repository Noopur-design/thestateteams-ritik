import { afterEach, beforeEach, afterAll, expect, test, vi } from "vitest";
import { site } from "@/content/site";
import { POST as forgot } from "@/app/api/v1/auth/forgot/route";
import { POST as check } from "@/app/api/v1/auth/link/check/route";
import { POST as accept } from "@/app/api/v1/auth/link/route";
import { GET as me } from "@/app/api/v1/auth/me/route";
import { POST as invite } from "@/app/api/v1/users/route";
import { POST as makeLink } from "@/app/api/v1/users/[id]/link/route";
import { call, closeDb, db, sql } from "../helpers";
import { cookiesOf, emailsTo, events, newEmail, person, stubFetch, withSecondStep } from "./helpers";

const url = site.url;
beforeEach(() => void stubFetch((address) => new Response("", { status: address.includes("resend") ? 500 : 200 })));
afterEach(() => {
  vi.unstubAllEnvs();
  site.url = url;
});
afterAll(async () => {
  vi.unstubAllGlobals();
  await closeDb();
});

const withEmail = () => {
  vi.stubEnv("RESEND_API_KEY", "key-for-tests");
  vi.stubEnv("EMAIL_FROM", "ClipBomber <test@example.com>");
  site.url = "https://clipbomber.test";
};
const open = (token: string, password = "nine green ladders 52") => call(accept, { method: "POST", body: { token, password } });
const look = (token: string) => call(check, { method: "POST", body: { token } });
const inviteBy = (cookie: string, body: object = {}, key?: string) =>
  call(invite, {
    method: "POST",
    cookie,
    body: { name: "New Person", email: newEmail(), role: "accounts", ...body },
    ...(key && { headers: { "idempotency-key": key } }),
  });
const tokenIn = (path: string) => path.split("#")[1];

test("without an email service the owner gets the invitation once, and it works once", async () => {
  const owner = await person("owner");
  const email = newEmail();
  const { status, data } = await inviteBy(owner.cookie, { email });
  expect(status).toBe(201);
  expect(data.person).toMatchObject({ email, role: "accounts", hasPassword: false, isActive: true });
  expect(data.link.path).toMatch(/^\/admin\/welcome#[\w-]{43}$/);
  expect(Date.parse(data.link.expiresAt) - Date.now()).toBeGreaterThan(6.9 * 86_400_000);
  const token = tokenIn(data.link.path);

  expect((await look(token)).data).toEqual({ name: "New Person", email, purpose: "invite" });
  expect((await open(token, "too short")).status).toBe(422);
  const answers = await Promise.all([open(token), open(token)]);
  expect(answers.map(({ status }) => status).sort()).toEqual([200, 410]);
  const cookie = cookiesOf(answers.find(({ status }) => status === 200)!);
  expect((await call(me, { cookie })).data).toMatchObject({ email, role: "accounts" });
  expect((await look(token)).error.code).toBe("link_expired");
  expect((await look("made-up")).status).toBe(410);
});

test("no token can be read in the database", async () => {
  const { data } = await inviteBy((await person("owner")).cookie);
  const token = tokenIn(data.link.path);
  const rows = [
    await db.rows(sql`select t::text from user_tokens t`),
    await db.rows(sql`select t::text from idempotency_keys t`),
    await db.rows(sql`select t::text from audit_log t`),
  ];
  expect(rows.every((list) => list.length)).toBe(true);
  expect(JSON.stringify(rows)).not.toContain(token);
});

test("an invitation that is sent twice makes one person, and an address is there once", async () => {
  const { cookie } = await person("owner");
  const email = newEmail();
  const [first, second] = [await inviteBy(cookie, { email }, "0123456789abcdefgh"), await inviteBy(cookie, { email }, "0123456789abcdefgh")];
  expect(second.data).toEqual(first.data);
  expect((await inviteBy(cookie, { email: email.toUpperCase() })).error.code).toBe("email_taken");
});

test("old links end when time is over, a new one is made, or the account is switched off", async () => {
  const { cookie } = await person("owner");
  const { data } = await inviteBy(cookie);
  const again = await call(makeLink, { method: "POST", cookie, params: { id: data.person.id } });
  expect((await look(tokenIn(data.link.path))).status).toBe(410);
  const token = tokenIn(again.data.link.path);
  expect((await look(token)).data.purpose).toBe("invite");
  await db.run(sql`update users set is_active = false where id = ${data.person.id}`);
  expect((await open(token)).status).toBe(410);
  await db.run(sql`update users set is_active = true where id = ${data.person.id}`);
  await db.run(sql`update user_tokens set expires_at = now() - interval '1 second' where user_id = ${data.person.id}`);
  expect((await open(token)).status).toBe(410);
});

test("a link for a new password ends all sessions, and does not replace the second step", async () => {
  const owner = await person("owner");
  const other = await person("editor");
  await withSecondStep(other.cookie);
  const { data } = await call(makeLink, { method: "POST", cookie: owner.cookie, params: { id: other.id } });
  expect(Date.parse(data.link.expiresAt) - Date.now()).toBeLessThanOrEqual(60 * 60_000);
  const answer = await open(tokenIn(data.link.path));
  expect(answer.data).toEqual({ state: "pending" });
  expect((await call(me, { cookie: other.cookie })).status).toBe(401);
  expect((await events("auth.password_reset")).at(-1)?.author).toBe("Test editor");
});

test("a forgotten password gets the same answer for everybody, and one email for those with an account", async () => {
  withEmail();
  const { email } = await person();
  const off = await person("editor", { isActive: false });
  const ask = (to: string, headers?: Record<string, string>) => call(forgot, { method: "POST", body: { email: to }, headers });
  const answers = [await ask(newEmail()), await ask(off.email), await ask(email, { host: "evil.test", origin: "https://evil.test" })];
  for (const { status, data } of answers) expect({ status, data }).toEqual({ status: 200, data: { canSend: true } });
  await vi.waitFor(async () => expect(await emailsTo(email)).toHaveLength(1));
  expect(await emailsTo(off.email)).toEqual([]);

  // The address comes from our settings and not from the request
  const [{ text }] = await emailsTo(email);
  expect(text).not.toContain("evil");
  const token = text.match(/https:\/\/clipbomber\.test\/admin\/welcome#([\w-]{43})/)![1];
  expect((await look(token)).data).toMatchObject({ email, purpose: "reset" });

  for (let i = 0; i < 4; i++) expect((await ask(email)).status).toBe(200);
  await new Promise((next) => setTimeout(next, 300));
  expect(await emailsTo(email)).toHaveLength(3);
  expect((await open(token)).status).toBe(200);
});

test("with an email service, the owner does not see the link", async () => {
  withEmail();
  const { cookie } = await person("owner");
  const email = newEmail();
  const { data } = await inviteBy(cookie, { email });
  expect(data.link).toEqual({ expiresAt: expect.any(String) });
  expect((await emailsTo(email))[0]).toMatchObject({ subject: expect.stringContaining("account"), text: expect.stringContaining("/admin/welcome#") });
});

test("without an email service, a forgotten password makes no link", async () => {
  const { id, email } = await person();
  expect((await call(forgot, { method: "POST", body: { email } })).data).toEqual({ canSend: false });
  expect(await db.rows(sql`select id from user_tokens where user_id = ${id}`)).toEqual([]);
});
