import { randomUUID } from "node:crypto";
import { afterAll, beforeEach, expect, test } from "vitest";
import type { Role } from "@/lib/admin/types";
import { defaults } from "@/lib/cms/defaults";
import { closeDb, db, login, sql } from "../helpers";
import { change, client, empty, enquiry, paper, read } from "./data";

beforeEach(empty);
afterAll(() => empty().then(closeDb));

const as = async (role: Role) => (await login(role)).cookie;
const set = (key: string, value: unknown) => ({ type: "site.set", key, value });

test("each role reads and changes only its part", async () => {
  const lists = ["site", "versions", "clients", "enquiries", "papers", "business", "audit-log"] as const;
  const allowed: Record<Role, string[]> = {
    owner: [...lists],
    viewer: [...lists],
    editor: ["site", "audit-log"],
    accounts: ["site", "clients", "enquiries", "papers", "business", "audit-log"],
  };
  const operations = {
    site: set("heroWords", ["podcasts"]),
    system: set("contact", { ...defaults.contact, address: "1 Example Road" }),
    kill: { type: "site.publish", parts: ["switches"] },
    office: { type: "client.save", entry: client() },
    business: { type: "business.save", fields: { city: "Delhi" } },
  };
  const mayChange: Record<Role, string[]> = { owner: Object.keys(operations), viewer: [], editor: ["site"], accounts: ["office"] };
  for (const role of Object.keys(allowed) as Role[]) {
    const cookie = await as(role);
    for (const list of lists) expect([role, list, (await read(list, cookie)).status]).toEqual([role, list, allowed[role].includes(list) ? 200 : 403]);
    for (const [name, operation] of Object.entries(operations)) {
      await empty();
      const { data } = role === "viewer" ? { data: undefined } : await read("business", await as("owner"));
      const { status } = await change(cookie, [operation], { business: data?.version ?? 0 });
      expect([role, name, status]).toEqual([role, name, mayChange[role].includes(name) ? 200 : 403]);
    }
  }
  expect((await change("", [operations.site])).status).toBe(401);
});

test("the draft is not for everybody, and the history shows each role its own lines", async () => {
  const owner = await as("owner");
  await change(owner, [set("heroWords", ["secret plan"]), { type: "client.save", entry: client(), note: "Added a client" }]);
  await change(owner, [{ ...set("contact", defaults.contact), note: "Changed the contact" }]);
  expect((await read("site", owner)).data.draft.heroWords).toEqual(["secret plan"]);
  expect((await read("site", await as("accounts"))).data).toEqual({ draft: {}, live: {}, versions: {} });
  const areas = async (role: Role) => new Set((await read("audit-log", await as(role), "?limit=200")).data.map(({ area }: { area: string }) => area));
  expect(await areas("editor")).toEqual(new Set(["site"]));
  expect(await areas("accounts")).toEqual(new Set(["office"]));
  expect(await areas("viewer")).toContain("office");
});

test("whoever is slower is told so, and nothing is written over", async () => {
  const [first, second] = [await as("owner"), await as("editor")];
  const saved = await change(first, [set("heroWords", ["one"])]);
  const version = saved.data.versions["draft/heroWords"];
  expect(version).toBeGreaterThan(0);

  const late = await change(second, [set("styles", defaults.styles), set("heroWords", ["two"])]);
  expect(late).toMatchObject({ status: 409, error: { code: "conflict", details: { row: "draft/heroWords", operation: 1 } } });
  // All or nothing
  expect((await read("site", first)).data.draft).toEqual({ heroWords: ["one"] });

  const next = await change(second, [set("heroWords", ["two"]), set("heroWords", ["three"])], { "draft/heroWords": version });
  const newer = next.data.versions["draft/heroWords"];
  expect(newer).toBeGreaterThan(version);
  expect((await change(first, [set("heroWords", ["four"])], { "draft/heroWords": version })).status).toBe(409);
  expect((await read("site", first)).data.draft).toEqual({ heroWords: ["three"] });

  // Also for something that was deleted meanwhile, or came back
  const entry = client();
  const row = `client/${entry.id}`;
  expect((await change(first, [{ type: "client.save", entry }])).data.versions).toEqual({ [row]: 1 });
  expect((await change(first, [{ type: "client.delete", id: entry.id }], { [row]: 1 })).data.versions).toEqual({ [row]: 0 });
  expect((await change(first, [{ type: "client.save", entry }], { [row]: 1 })).status).toBe(409);
  expect((await change(first, [{ type: "client.save", entry }])).data.versions).toEqual({ [row]: 3 });
  const unset = await change(first, [{ type: "site.unset", key: "heroWords" }], { "draft/heroWords": newer });
  expect(unset.data.versions).toEqual({ "draft/heroWords": 0 });
  expect((await change(first, [set("heroWords", ["again"])])).data.versions["draft/heroWords"]).toBeGreaterThan(newer);
});

test("two at the same moment: one of them wins", async () => {
  const cookies = await Promise.all([as("owner"), as("owner"), as("editor")]);
  const answers = await Promise.all(cookies.map((cookie, i) => change(cookie, [set("heroWords", [`word ${i}`])])));
  expect(answers.map(({ status }) => status).sort()).toEqual([200, 409, 409]);
});

test("the same request twice acts once", async () => {
  const owner = await as("owner");
  const headers = { "idempotency-key": randomUUID() };
  const send = () => change(owner, [set("heroWords", ["one"]), { type: "site.publish" }], {}, headers);
  const [a, b] = [await send(), await send()];
  expect([a.status, b.status]).toEqual([200, 200]);
  expect(b.data).toEqual(a.data);
  expect((await read("versions", owner)).data).toHaveLength(1);
});

test("publishing, switches that do not wait, and discarding", async () => {
  const owner = await as("owner");
  let versions: Record<string, number> = {};
  const run = async (...operations: object[]) => {
    const { status, data, error } = await change(owner, operations, versions);
    expect(error).toBeUndefined();
    expect(status).toBe(200);
    versions = Object.fromEntries(Object.entries({ ...versions, ...data.versions }).filter(([, version]) => version)) as typeof versions;
  };
  const state = async () => (await read("site", owner)).data;

  const video = { ...defaults.media[0], id: "new-video", src: "/files/new.mp4", origin: "upload" };
  await run(set("heroWords", ["draft"]), set("media", [video, ...defaults.media]));
  // An upload is in the published library at once, the words are not
  let now = await state();
  expect(now.live.media.map(({ id }: { id: string }) => id)).toContain("new-video");
  expect(now.live.heroWords).toBeUndefined();

  const off = { ...defaults.switches, isOffline: true };
  await run(set("switches", off), { type: "site.publish", parts: ["switches"], note: "Switched the website off" });
  now = await state();
  expect(now.live.switches.isOffline).toBe(true);
  expect(now.live.heroWords).toBeUndefined();

  await run({ type: "site.publish", note: "" });
  expect((await state()).live).toEqual((await state()).draft);
  await run(set("heroWords", ["later"]), set("steps", defaults.steps));
  await run({ type: "site.discard" });
  now = await state();
  expect(now.draft).toEqual(now.live);
  expect(now.draft.steps).toBeUndefined();

  const [last, before] = (await read("versions", owner)).data;
  expect(last).toMatchObject({ note: "", isSwitch: false, author: "Test owner", changes: { heroWords: ["draft"] } });
  expect(before).toMatchObject({ note: "Switched the website off", isSwitch: true });

  // Somebody who has not seen the latest draft cannot publish it
  await run(set("heroWords", ["new"]));
  const { ["draft/heroWords"]: _new, ...old } = versions;
  expect((await change(owner, [{ type: "site.publish" }], old)).error.code).toBe("conflict");
  expect((await change(owner, [{ type: "site.discard" }], old)).error.code).toBe("conflict");
});

test("30 versions are kept, and switches do not push out the others", async () => {
  const owner = await as("owner");
  const words = (i: number) => [set("heroWords", [`${i}`]), { type: "site.publish", note: `Work ${i}` }];
  const all = async () => {
    const list: { id: string; note: string; isSwitch: boolean }[] = [];
    for (let cursor = ""; ;) {
      const { data, meta } = await read("versions", owner, `?limit=10${cursor && `&cursor=${cursor}`}`);
      list.push(...data);
      if (!meta.next) return list;
      cursor = meta.next;
    }
  };
  await change(owner, [...Array(20).keys()].flatMap(words));
  let versions = (await read("site", owner)).data.versions;
  await change(
    owner,
    [...Array(15).keys()].flatMap((i) => [
      set("switches", { ...defaults.switches, hasMotion: !!(i % 2) }),
      { type: "site.publish", parts: ["switches"], note: `Switch ${i}` },
    ]),
    versions,
  );
  const kept = await all();
  expect(kept).toHaveLength(30);
  expect(new Set(kept.map(({ id }) => id)).size).toBe(30);
  expect(kept[0].note).toBe("Switch 14");
  expect(kept.filter(({ isSwitch }) => !isSwitch)).toHaveLength(20);
  versions = (await read("site", owner)).data.versions;
  await change(owner, [...Array(31).keys()].flatMap(words), versions);
  expect((await all()).map(({ note }) => note)).toEqual([...Array(30).keys()].map((i) => `Work ${30 - i}`));
  expect((await read("versions", owner, "?limit=11")).status).toBe(422);
});

test("enquiries and clients, page by page", async () => {
  const accounts = await as("accounts");
  const clients = Array.from({ length: 5 }, (_, i) => client({ name: `Client ${i}` }));
  const lead = enquiry({ clientId: clients[0].id, followUp: "2026-12-31" });
  // Rows of one transaction have the same time, which must not lose any of them
  expect((await change(accounts, [...clients.map((entry) => ({ type: "client.save", entry })), { type: "enquiry.save", entry: lead }])).status).toBe(200);
  const seen: string[] = [];
  for (let next: string | null = ""; next !== null;) {
    const page = await read("clients", accounts, `?limit=2${next && `&cursor=${next}`}`);
    expect(page.data.length).toBeLessThanOrEqual(2);
    seen.push(...page.data.map(({ id }: { id: string }) => id));
    next = page.meta.next;
  }
  expect(seen.sort()).toEqual(clients.map(({ id }) => id).sort());
  const [saved] = (await read("enquiries", accounts)).data;
  expect(saved).toEqual({ ...lead, version: 1, createdAt: expect.any(String) });
  expect((await read("clients", accounts, "?cursor=nonsense")).status).toBe(400);
  expect((await change(accounts, [{ type: "enquiry.save", entry: { ...enquiry(), status: "paid" } }])).error.fields).toHaveProperty([
    "operations.0.entry.status",
  ]);
});

test("typing is one line in the history, but every deleting and publishing is its own", async () => {
  const user = await login("owner");
  const entry = client();
  const row = `client/${entry.id}`;
  for (const version of [0, 1, 2])
    await change(user.cookie, [{ type: "client.save", entry: { ...entry, name: `Name ${version}` }, note: "Changed a client" }], { [row]: version });
  await change(user.cookie, [{ type: "client.delete", id: entry.id, note: "Deleted a client" }], { [row]: 3 });
  const lines = await db.rows(sql`select event, text, author, details from audit_log where user_id = ${user.id} order by id`);
  expect(lines).toEqual([
    { event: "client.save", text: "Changed a client", author: "Test owner", details: { rows: [row] } },
    { event: "client.delete", text: "Deleted a client", author: "Test owner", details: { rows: [row] } },
  ]);
  await expect(db.run(sql`delete from audit_log where user_id = ${user.id}`)).rejects.toThrow();
});

test("a new database starts with our name, without examples", async () => {
  const owner = await as("owner");
  expect((await read("business", owner)).data).toMatchObject({ legalName: defaults.name, invoicePrefix: "INV", nextInvoice: 1, nextQuote: 1, version: 1 });
  for (const list of ["clients", "enquiries", "papers", "versions"] as const) expect((await read(list, owner)).data).toEqual([]);
});

test("the bank account and the PAN are unreadable in the database", async () => {
  const owner = await as("owner");
  const secrets = { accountNumber: "000111222333", pan: "ABCDE1234F" };
  const { data } = await read("business", owner);
  await change(owner, [{ type: "business.save", fields: secrets }], { business: data.version });
  const sent = paper({ status: "sent" });
  await change(owner, [{ type: "paper.save", entry: sent }], { business: data.version + 1 });
  expect((await read("business", owner)).data).toMatchObject(secrets);
  expect((await read("papers", owner)).data[0].business).toMatchObject(secrets);
  const stored = JSON.stringify([
    await db.rows(sql`select * from business`),
    await db.rows(sql`select * from papers`),
    await db.rows(sql`select * from audit_log`),
  ]);
  for (const secret of Object.values(secrets)) expect(stored).not.toContain(secret);
  // A value that was moved to another place does not open
  await db.run(sql`update papers set business = (select details from business)`);
  expect((await read("papers", owner)).status).toBe(500);
});

test("the rules for quotations and invoices", async () => {
  const cookie = await as("accounts");
  const save = (entry: object, version = 0) => change(cookie, [{ type: "paper.save", entry }], { [`paper/${(entry as { id: string }).id}`]: version });
  const entry = paper({ number: "INV/2026-27/007" });
  expect((await save(entry)).status).toBe(200);

  // Numbers are unique for each kind, whatever their case
  expect((await save(paper({ number: "inv/2026-27/007" }))).error).toMatchObject({ code: "number_taken", details: { operation: 0 } });
  expect((await save(paper({ number: "INV/2026-27/007", kind: "quote" }))).status).toBe(200);

  // The number counts on, without a new version of the settings
  expect((await read("business", cookie)).data).toMatchObject({ nextInvoice: 8, nextQuote: 1, version: 1 });

  // Quantities have three decimals, rupees two
  const [invoice] = (await read("papers", cookie)).data.filter(({ kind }: { kind: string }) => kind === "invoice");
  expect(invoice).toMatchObject({ ...entry, version: 1 });
  expect(invoice).not.toHaveProperty("business");

  // Totals and our own details do not come from the panel
  expect((await save({ ...entry, total: 1 }, 1)).status).toBe(422);
  expect((await save({ ...entry, business: { legalName: "Somebody else" } }, 1)).status).toBe(422);

  // What was sent keeps our details from that day
  const row = `paper/${entry.id}`;
  expect((await change(cookie, [{ type: "paper.save", entry: { ...entry, status: "sent" } }], { [row]: 1, business: 1 })).status).toBe(200);
  const owner = await as("owner");
  await change(owner, [{ type: "business.save", fields: { legalName: "New name" } }], { business: 1 });
  const payments = [{ id: "p1", date: "2026-12-05", amount: 100.5, method: "UPI", reference: "" }];
  expect((await save({ ...entry, status: "sent", payments }, 2)).status).toBe(200);
  const sent = (await read("papers", cookie)).data.find(({ id }: { id: string }) => id === entry.id);
  expect(sent).toMatchObject({ payments, business: { legalName: defaults.name } });

  // It cannot be deleted, nor become a draft again to be deleted then
  const remove = (id: string, version: number) => change(cookie, [{ type: "paper.delete", id }], { [`paper/${id}`]: version });
  expect((await remove(entry.id, 3)).error.code).toBe("invoice_sent");
  expect((await save({ ...entry, status: "draft" }, 3)).status).toBe(422);
  expect((await save({ ...entry, status: "sent", kind: "quote" }, 3)).status).toBe(422);
  expect((await save({ ...entry, status: "cancelled", payments }, 3)).status).toBe(200);
  expect((await remove(entry.id, 4)).status).toBe(409);

  // A draft can be deleted, and its number is free again
  const draft = paper({ number: "INV/2026-27/008" });
  await save(draft);
  expect((await remove(draft.id, 1)).status).toBe(200);
  expect((await save(paper({ number: "INV/2026-27/008" }))).status).toBe(200);

  for (const wrong of [
    { items: [] },
    { until: "2026-11-01" },
    { status: "accepted" },
    { kind: "quote", payments },
    { discount: { type: "percent", value: 101 } },
    { date: "2026-02-30" },
    { number: " " },
    { items: [{ id: "a", description: "", detail: "", quantity: -1, rate: 1 }] },
  ])
    expect([wrong, (await save(paper(wrong))).status]).toEqual([wrong, 422]);
});

test("a client that is deleted stays on the papers", async () => {
  const cookie = await as("accounts");
  const person = client();
  const entry = paper({ client: { ...person, createdAt: "" } });
  await change(cookie, [
    { type: "client.save", entry: person },
    { type: "paper.save", entry },
  ]);
  expect((await change(cookie, [{ type: "client.delete", id: person.id }], { [`client/${person.id}`]: 1 })).status).toBe(200);
  expect((await read("clients", cookie)).data).toEqual([]);
  expect((await read("papers", cookie)).data[0].client).toMatchObject(person);
  await db.run(sql`delete from clients where id = ${person.id}`);
  expect((await read("papers", cookie)).data).toHaveLength(1);
});

test("the history names every client that was changed, also with the same words", async () => {
  const user = await login("accounts");
  const [one, two] = [client(), client()];
  for (const entry of [one, two]) await change(user.cookie, [{ type: "client.save", entry, note: "Changed a client" }]);
  const lines = await db.rows<{ rows: string[] }>(sql`select details->'rows' as rows from audit_log where user_id = ${user.id} order by id`);
  expect(lines.map(({ rows }) => rows)).toEqual([[`client/${one.id}`], [`client/${two.id}`]]);
});

test("an invoice does not leave with other details than the ones that were on the screen", async () => {
  const [owner, accounts] = [await login("owner"), await login("accounts")];
  const { version } = (await read("business", accounts.cookie)).data;
  const entry = paper({ status: "sent" });
  await change(owner.cookie, [{ type: "business.save", fields: { accountNumber: "5555" } }], { business: version });
  const row = `paper/${entry.id}`;
  expect((await change(accounts.cookie, [{ type: "paper.save", entry }], { [row]: 0, business: version })).error.code).toBe("conflict");
  expect((await change(accounts.cookie, [{ type: "paper.save", entry }], { [row]: 0, business: version + 1 })).status).toBe(200);
});
