import { createHash } from "node:crypto";
import { afterAll, beforeEach, expect, test, vi } from "vitest";
import { POST as change } from "@/app/api/v1/auth/password/route";
import { DELETE as endOne } from "@/app/api/v1/auth/sessions/[id]/route";
import { DELETE as endOthers, GET as devices } from "@/app/api/v1/auth/sessions/route";
import { checkNewPassword, hashPassword, isPassword } from "@/lib/server/auth/passwords";
import { startSession } from "@/lib/server/sessions";
import { call, closeDb, db, sql } from "../helpers";
import { person, PASSWORD, stubFetch } from "./helpers";

beforeEach(() => void stubFetch());
afterAll(async () => {
  vi.unstubAllGlobals();
  await closeDb();
});

const who = { name: "Test Person", email: "someone@example.com" };
const problem = (password: string) =>
  checkNewPassword(password, who).then(
    () => undefined,
    ({ status, message }) => `${status} ${message}`,
  );

test("passwords are hashed with Argon2id and at least 19 MB", async () => {
  const hash = await hashPassword(PASSWORD);
  expect(hash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
  expect(await hashPassword(PASSWORD)).not.toBe(hash);
  expect([await isPassword(PASSWORD, hash), await isPassword("wrong", hash), await isPassword(PASSWORD, null)]).toEqual([true, false, false]);
  // Two keyboards may write the same letter in two ways
  expect(await isPassword("cafe\u0301 kettles 41", await hashPassword("caf\u00e9 kettles 41"))).toBe(true);
});

test("stolen passwords are found without telling anybody which one was meant", async () => {
  const stolen = "a stolen one 1987";
  const sum = createHash("sha1").update(stolen).digest("hex").toUpperCase();
  const fake = stubFetch(() => new Response(`0018A45C4D1DEF81644B54AB7F969B88D65:0\r\n${sum.slice(5)}:37\r\n`));
  expect(await problem(stolen)).toMatch(/^422 .*stolen/);
  const [url, options] = fake.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toBe(`https://api.pwnedpasswords.com/range/${sum.slice(0, 5)}`);
  expect(options.headers).toEqual({ "Add-Padding": "true" });
  expect(options.signal).toBeInstanceOf(AbortSignal);
  // Lines with 0 are only there to hide the size of the answer
  stubFetch(() => new Response(`${sum.slice(5)}:0`));
  expect(await problem(stolen)).toBeUndefined();
});

test("without the big list, the short one still helps", async () => {
  stubFetch(() => Promise.reject(new Error("no internet")));
  expect(await problem("Password@1234")).toContain("stolen");
  expect(await problem("ababababababab")).toContain("stolen");
  expect(await problem(PASSWORD)).toBeUndefined();
  stubFetch(() => new Response("", { status: 503 }));
  expect(await problem("qwertyuiop123")).toContain("stolen");
});

test("the own name, email address and ClipBomber are no part of a password", async () => {
  expect(await problem("my PERSON kettle 41")).toContain("name");
  expect(await problem("someone kettle 41")).toContain("name");
  expect(await problem("ClipBomber kettle 41")).toContain("name");
});

test("changing the password asks for the old one and logs out the other devices", async () => {
  const { id, cookie } = await person();
  const { cookie: other } = await startSession(db, id, "active", {});
  const send = (body: object) => call(change, { method: "POST", cookie, body: { password: PASSWORD, next: "nine green ladders 52", ...body } });
  expect((await send({ password: "not the password" })).error.fields.password).toBeTruthy();
  expect((await send({ next: "short" })).error.fields.next).toBeTruthy();
  expect((await send({ next: PASSWORD })).error.fields.next).toBeTruthy();
  expect((await send({ next: "editor kettles 41" })).error.fields.next).toBeTruthy();
  expect((await call(devices, { cookie })).data).toHaveLength(2);

  expect((await send({})).status).toBe(200);
  expect((await call(devices, { cookie: other.split(";")[0] })).status).toBe(401);
  expect((await call(devices, { cookie })).data).toHaveLength(1);
  const row = await db.first<{ password_hash: string }>(sql`select password_hash from users where id = ${id}`);
  expect(await isPassword("nine green ladders 52", row?.password_hash)).toBe(true);
});

test("guessing the current password from an open panel is limited", async () => {
  const { cookie } = await person();
  const statuses = [];
  for (let i = 0; i < 9; i++)
    statuses.push((await call(change, { method: "POST", cookie, body: { password: "a guess", next: "nine green ladders 52" } })).status);
  expect(statuses.slice(0, 8).every((status) => status === 422)).toBe(true);
  expect(statuses[8]).toBe(429);
});

test("people see and end only their own devices", async () => {
  const me = await person();
  const stranger = await person();
  await startSession(db, me.id, "active", { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36" });
  const { data } = await call(devices, { cookie: me.cookie });
  expect(data.map(({ device, isCurrent }: { device: string; isCurrent: boolean }) => [device, isCurrent])).toEqual(
    expect.arrayContaining([
      ["Chrome on Windows", false],
      ["A browser", true],
    ]),
  );
  const end = (id: string, cookie: string) => call(endOne, { method: "DELETE", cookie, params: { id } });
  const other = data.find(({ isCurrent }: { isCurrent: boolean }) => !isCurrent).id;
  expect((await end(other, stranger.cookie)).status).toBe(404);
  expect((await end("nonsense", me.cookie)).status).toBe(422);
  expect((await end(other, me.cookie)).status).toBe(200);
  await startSession(db, me.id, "active", {});
  expect((await call(endOthers, { method: "DELETE", cookie: me.cookie })).data).toEqual({ ended: 1 });
  expect((await call(devices, { cookie: stranger.cookie })).data).toHaveLength(1);
});
