import { randomUUID } from "node:crypto";
import { afterAll, afterEach, beforeEach, expect, test, vi } from "vitest";
import { POST } from "@/app/api/v1/contact/route";
import { decrypt } from "@/lib/server/crypto";
import { call, closeDb, db, sql } from "../helpers";

vi.mock("next/cache", async () => (await import("./next")).nextCache);

const fetched = vi.fn(async (_url: unknown, _init?: RequestInit) => new Response("{}"));
beforeEach(async () => {
  vi.stubGlobal("fetch", fetched);
  fetched.mockClear();
  await db.run(sql`delete from jobs`);
});
afterEach(() => vi.unstubAllEnvs());
afterAll(async () => {
  vi.unstubAllGlobals();
  await closeDb();
});

const form = (changes: Record<string, unknown> = {}) => ({
  submissionId: randomUUID(),
  elapsed: 9_000,
  page: "/get-in-touch",
  name: "Test Visitor",
  email: "visitor@example.com",
  phone: "00000 00000",
  contentType: "Podcasts",
  clipsPerMonth: "100 clips",
  message: "Hello",
  ...changes,
});
const send = (body: unknown, options: { ip?: string; headers?: Record<string, string> } = {}) => call(POST, { method: "POST", body, ...options });
type Lead = { id: string; name: string; contact: string; message: string; status: string; source: string; version: number };
const leadsOf = (id: string) => db.rows<Lead>(sql`select id, name, contact, message, status, source, version from leads where submission_id = ${id}`);

test("an enquiry is stored as it was typed", async () => {
  const body = form({ name: "  <img src=x onerror=alert(1)>  ", message: "'; drop table leads; --" });
  expect(await send(body)).toMatchObject({ status: 201, data: { received: true } });
  expect(await leadsOf(body.submissionId)).toMatchObject([
    {
      name: "<img src=x onerror=alert(1)>",
      contact: "00000 00000, visitor@example.com",
      message: "'; drop table leads; --",
      status: "new",
      source: "Website form",
      version: 1,
    },
  ]);
});

test("a name is enough, as in the form that opens a chat", async () => {
  const { submissionId, elapsed, page, name } = form();
  expect((await send({ submissionId, elapsed, page, name })).status).toBe(201);
  expect(await leadsOf(submissionId)).toMatchObject([{ contact: "", message: "" }]);
});

test("sent again it stays one enquiry, with the latest answers", async () => {
  const body = form();
  const answers = await Promise.all([send(body), send(body), send(body)]);
  expect(answers.map(({ status }) => status)).toEqual([201, 201, 201]);
  expect(await leadsOf(body.submissionId)).toMatchObject([{ version: 1 }]);
  await send({ ...body, message: "One more thing" });
  expect(await leadsOf(body.submissionId)).toMatchObject([{ message: "One more thing", version: 2 }]);
});

test("a visitor cannot change an enquiry that we work with, or bring back one that was deleted", async () => {
  const body = form();
  await send(body);
  await db.run(sql`update leads set status = 'talking' where submission_id = ${body.submissionId}`);
  expect((await send({ ...body, message: "Changed" })).status).toBe(201);
  await db.run(sql`update leads set status = 'new', deleted_at = now() where submission_id = ${body.submissionId}`);
  await send({ ...body, message: "Changed" });
  expect(await leadsOf(body.submissionId)).toMatchObject([{ message: "Hello", version: 1 }]);
});

test("the audit log knows of it, without anything personal, because its lines can never be deleted", async () => {
  const body = form({ name: "Somebody Unusual" });
  await send(body);
  const [lead] = await leadsOf(body.submissionId);
  const lines = await db.rows(sql`select event, area, author, text, details from audit_log where details->>'id' = ${lead.id}`);
  expect(lines).toEqual([
    { event: "enquiry.received", area: "office", author: "Website", text: "New enquiry through the contact form", details: { id: lead.id } },
  ]);
});

test("programs are refused, and nothing is stored", async () => {
  const fast = form({ elapsed: 1_999 });
  const full = form({ website: "https://example.com" });
  expect((await send(fast)).status).toBe(422);
  expect((await send(full)).status).toBe(422);
  expect([...(await leadsOf(fast.submissionId)), ...(await leadsOf(full.submissionId))]).toEqual([]);
});

test("wrong answers are refused at the field they belong to", async () => {
  expect((await send(form({ name: "   " }))).error.fields).toEqual({ name: "Please enter your name." });
  expect((await send(form({ email: "nobody" }))).error.fields).toEqual({ email: "Enter a valid email address." });
  expect(Object.keys((await send(form({ message: "x".repeat(5_001), phone: "1".repeat(41) }))).error.fields)).toEqual(["phone", "message"]);
  expect((await send(form({ status: "won" }))).status).toBe(422);
  expect((await send(form({ submissionId: "1" }))).status).toBe(422);
  expect((await send(form({ message: "x".repeat(40_000) }))).status).toBe(413);
  expect((await send(form(), { headers: { origin: "https://evil.test" } })).error.code).toBe("wrong_origin");
});

test("one address can send ten in ten minutes", async () => {
  const statuses = [];
  for (let i = 0; i < 11; i++) statuses.push((await send(form(), { ip: "9.9.9.9" })).status);
  expect(statuses).toEqual([...Array(10).fill(201), 429]);
  expect((await send(form(), { ip: "9.9.9.8" })).status).toBe(201);
});

test("with FORM_ENDPOINT another service gets a copy, which waits encrypted until it has arrived", async () => {
  await send(form());
  expect(await db.rows(sql`select id from jobs`)).toEqual([]);

  vi.stubEnv("FORM_ENDPOINT", "https://forms.example.com/in");
  fetched.mockResolvedValueOnce(new Response(null, { status: 500 }));
  const body = form({ name: "Forwarded Person" });
  await send(body);
  await vi.waitFor(async () => expect((await db.first(sql`select attempts from jobs`))?.attempts).toBe(1));
  const job = await db.first<{ payload: { data: string }; status: string }>(sql`select payload, status from jobs`);
  expect(job!.status).toBe("waiting");
  expect(JSON.stringify(job!.payload)).not.toContain("Forwarded Person");
  expect(JSON.parse(decrypt(job!.payload.data, "job"))).toEqual({
    form: "contact",
    submissionId: body.submissionId,
    pagePath: "/get-in-touch",
    name: "Forwarded Person",
    email: "visitor@example.com",
    phone: "00000 00000",
    contentType: "Podcasts",
    clipsPerMonth: "100 clips",
    message: "Hello",
  });
});

test("without a database the form is passed on, or says how else to reach us", async () => {
  vi.stubEnv("DATABASE_URL", "");
  const body = form();
  const refused = await send(body);
  expect(refused).toMatchObject({ status: 503, error: { code: "no_endpoint" } });
  expect(refused.error.message).toMatch(/instead/);

  vi.stubEnv("FORM_ENDPOINT", "https://forms.example.com/in");
  expect((await send(body)).status).toBe(201);
  expect(fetched).toHaveBeenCalledTimes(1);
  const [url, init] = fetched.mock.calls[0];
  expect(url).toBe("https://forms.example.com/in");
  expect(JSON.parse(init!.body as string)).toMatchObject({ form: "contact", submissionId: body.submissionId, name: "Test Visitor" });

  fetched.mockRejectedValueOnce(new Error("down"));
  expect((await send(body)).error.code).toBe("not_forwarded");
  expect((await send(form({ elapsed: 5 }))).status).toBe(422);
  vi.unstubAllEnvs();
  expect(await leadsOf(body.submissionId)).toEqual([]);
});

test("characters that nobody sees do not get in the way later", async () => {
  const body = form({ message: "One\u000bTwo\u0001\u0000", name: "Test\u0000 Visitor" });
  expect((await send(body)).status).toBe(201);
  expect(await leadsOf(body.submissionId)).toMatchObject([{ message: "One\nTwo", name: "Test Visitor" }]);
});
