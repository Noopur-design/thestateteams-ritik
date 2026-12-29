import { afterAll, afterEach, beforeEach, expect, test, vi } from "vitest";
import { openLiveStore, type LiveStore, type SaveStatus, type Unsaved } from "@/lib/admin/live-store";
import { officeOperations, unpublishedIn, type Operation } from "@/lib/admin/site-state";
import type { Client, Paper, Role, Workspace } from "@/lib/admin/types";
import { defaults, withChanges } from "@/lib/cms/defaults";
import { startSession } from "@/lib/server/sessions";
import { closeDb, db, login, sql } from "../helpers";
import { client, empty, paper, read, routes } from "./data";

/** What the panel of each test has sent, and what it should get instead of an answer */
let sent: { key: string; body: { operations: Operation[] } }[];
let trouble: (() => Response | Promise<Response>)[];
let cookie = "";
const opened: LiveStore[] = [];

/** The panel talks to the routes themselves, only without a network in between */
beforeEach(async () => {
  await empty();
  [sent, trouble] = [[], []];
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, value),
    removeItem: (key: string) => void storage.delete(key),
  });
  vi.stubGlobal("fetch", async (path: string, init: RequestInit & { headers: Record<string, string> }) => {
    const name = path.match(/^\/api\/v1\/([\w-]+)/)![1] as keyof typeof routes;
    if (name === "changes") sent.push({ key: init.headers["Idempotency-Key"], body: JSON.parse(init.body as string) });
    const wrong = name === "changes" ? trouble.shift() : undefined;
    if (wrong) return wrong();
    return routes[name](
      new Request(`https://clipbomber.test${path}`, {
        method: init.method,
        body: init.body,
        headers: { ...init.headers, host: "clipbomber.test", origin: "https://clipbomber.test", cookie, "x-forwarded-for": "10.9.9.9" },
      }),
    );
  });
});
afterEach(() => {
  for (const store of opened.splice(0)) store.close();
  vi.unstubAllGlobals();
});
afterAll(() => empty().then(closeDb));

async function open(role: Role, before?: Awaited<ReturnType<typeof login>>) {
  const user = before ?? (await login(role));
  const seen = { status: undefined as SaveStatus | undefined, lost: [] as Unsaved[], isOver: false, cookie: user.cookie };
  cookie = user.cookie;
  const store = openLiveStore(
    { id: user.id, name: `Test ${role}`, role },
    { onChange: () => {}, onStatus: (status) => (seen.status = status), onLost: (lost) => seen.lost.push(...lost), onEnd: () => (seen.isOver = true) },
  );
  opened.push(store);
  await store.start();
  const run = (...operations: Operation[]) => store.run(operations);
  return { store, seen, run, user, now: () => store.latest()! };
}
const words = (value: string[], note = "Changed the words"): Operation => ({ type: "site.set", key: "heroWords", value, note });
const publish: Operation = { type: "site.publish", note: "" };
const isSaved = (seen: { status?: SaveStatus }) => vi.waitFor(() => expect(seen.status?.state).toBe("saved"), { timeout: 5000 });
/** What a new visitor of the panel gets */
const onServer = async () => (await read("site", cookie)).data as Pick<Workspace, "draft" | "live"> & { versions: Record<string, number> };

test("typing shows at once and becomes one change", async () => {
  const { run, now, seen } = await open("owner");
  for (const text of ["p", "po", "pod"]) void run(words([text]));
  expect(withChanges(now().draft).heroWords).toEqual(["pod"]);
  expect(seen.status?.state).toBe("saving");
  await isSaved(seen);
  expect(sent).toHaveLength(1);
  expect(sent[0].body.operations).toHaveLength(1);
  expect((await onServer()).draft).toEqual({ heroWords: ["pod"] });
  // The next change knows the new version
  expect(await run(words(["next"]))).toBe(true);
  expect(seen.lost).toEqual([]);
});

test("publishing does not wait, and says when visitors see it", async () => {
  const { run, now } = await open("owner");
  void run(words(["live"]));
  expect(await run(publish)).toBe(true);
  expect((await onServer()).live).toEqual({ heroWords: ["live"] });
  expect(unpublishedIn(now())).toEqual([]);
  expect(now().versions[0].changes).toEqual({ heroWords: ["live"] });
});

test("a lost connection: the same request again, with the same key", async () => {
  const { run, seen } = await open("owner");
  const offline = () => Promise.reject(new TypeError("Failed to fetch"));
  trouble = [offline, () => new Response("Bad gateway", { status: 502 })];
  const isDone = run(words(["patient"]));
  await vi.waitFor(() => expect(seen.status?.state).toBe("offline"), { timeout: 5000 });
  expect(await isDone).toBe(true);
  expect(sent).toHaveLength(3);
  expect(new Set(sent.map(({ key }) => key)).size).toBe(1);
  expect((await onServer()).draft).toEqual({ heroWords: ["patient"] });
});

test("when somebody else was faster, their work stays and the panel says what was not saved", async () => {
  const slow = await open("owner");
  const fast = await open("editor");
  expect(await fast.run(words(["fast"]))).toBe(true);

  cookie = slow.seen.cookie;
  const lost = slow.run(words(["slow"], "Changed the words at the top"));
  // Something else at the same time is kept
  void slow.run({ type: "site.set", key: "description", value: "Another sentence.", note: "Changed the description" });
  expect(await lost).toBe(false);
  await isSaved(slow.seen);
  expect(slow.seen.lost).toEqual([{ text: "Changed the words at the top", reason: expect.stringContaining("Somebody else") }]);
  expect(slow.now().draft).toEqual({ heroWords: ["fast"], description: "Another sentence." });
  expect((await onServer()).draft).toEqual(slow.now().draft);
  // Now it works
  expect(await slow.run(words(["slow"]))).toBe(true);
});

test("what the server does not take stays on the screen until it is corrected", async () => {
  const { run, seen, now } = await open("owner");
  const link = (href: string): Operation => ({
    type: "site.set",
    key: "switches",
    value: { ...defaults.switches, banner: { isOn: false, text: "Hi", label: "", href } },
    note: "Changed the announcement",
  });
  const isPublished = [run(link("htt")), run(words(["fine"])), run(publish)][2];
  // Publishing now would leave out what is on the screen
  expect(await isPublished).toBe(false);
  await vi.waitFor(() =>
    expect(seen.status).toMatchObject({ state: "refused", refused: [{ text: "Changed the announcement", reason: expect.stringContaining("link") }] }),
  );
  await vi.waitFor(async () => expect((await onServer()).draft).toEqual({ heroWords: ["fine"] }), { timeout: 5000 });
  expect(withChanges(now().draft).switches.banner.href).toBe("htt");
  expect(now().live).toEqual({});
  expect(await run(publish)).toBe(false);

  expect(await run(link("https://example.com"))).toBe(true);
  expect(seen.status).toMatchObject({ state: "saved", refused: [] });
  expect(await run(publish)).toBe(true);

  void run(link("javascript:alert(1)"));
  await vi.waitFor(() => expect(seen.status?.state).toBe("refused"), { timeout: 5000 });
  opened[0].dropRefused();
  expect(withChanges(now().draft).switches.banner.href).toBe("https://example.com");
});

test("a paper with a number that is taken is not lost", async () => {
  const first = await open("accounts");
  const second = await open("accounts");
  const write = async (panel: typeof first, part: Partial<Paper>) => {
    cookie = panel.seen.cookie;
    const { office } = panel.now();
    const entry = { ...paper(), createdAt: new Date().toISOString(), ...part } as Paper;
    const saved = panel.now().office.papers.some(({ id }) => id === entry.id);
    const after = saved ? office.papers.map((old) => (old.id === entry.id ? entry : old)) : [entry, ...office.papers];
    return { entry, isDone: panel.run(...officeOperations("papers", office.papers, after, `Wrote ${entry.number}`)) };
  };
  expect(await (await write(first, { number: "INV/2026-27/001" })).isDone).toBe(true);
  const { entry } = await write(second, { number: "INV/2026-27/001" });
  await vi.waitFor(() => expect(second.seen.status?.refused[0]?.reason).toContain("taken"), { timeout: 5000 });
  expect(second.now().office.papers).toHaveLength(1);
  expect(await (await write(second, { ...entry, number: "INV/2026-27/002" })).isDone).toBe(true);
  expect(second.seen.status?.state).toBe("saved");
  expect((await read("papers", cookie)).data).toHaveLength(2);
  // Both have counted on
  expect((await read("business", cookie)).data.nextInvoice).toBe(3);
  expect(second.now().office.business.nextInvoice).toBe(3);
});

test("a client and a paper in one go, and what others have done shows after coming back", async () => {
  const { run, now, store, seen } = await open("accounts");
  const person = { ...client({ name: "New person" }), createdAt: new Date().toISOString() } as Client;
  const entry = { ...paper({ client: person }), createdAt: "" } as Paper;
  void run({ type: "client.save", entry: person, note: "Wrote an invoice" });
  expect(await run({ type: "paper.save", entry, note: "Wrote an invoice" })).toBe(true);
  expect(sent).toHaveLength(1);
  expect((await db.first<{ client_id: string }>(sql`select client_id from papers`))?.client_id).toBe(person.id);

  await db.run(sql`insert into leads (id, name, source) values ('from-site', 'A visitor', 'Website form')`);
  vi.useFakeTimers({ now: Date.now() + 60_000, toFake: ["Date"] });
  await store.refresh();
  vi.useRealTimers();
  expect(now().office.leads.map(({ name }) => name)).toEqual(["A visitor"]);
  expect(seen.lost).toEqual([]);
});

test("what was not sent when a session ended is not for the next person", async () => {
  const { run, seen, user } = await open("owner");
  await db.run(sql`delete from sessions where user_id = ${user.id}`);
  void run(words(["not lost"]));
  await vi.waitFor(() => expect(seen.isOver).toBe(true), { timeout: 5000 });

  // Nobody else gets it
  const other = await open("owner");
  expect(other.now().draft).toEqual({});
});

test("the same person goes on with it", async () => {
  const { run, seen, user } = await open("owner");
  await db.run(sql`delete from sessions where user_id = ${user.id}`);
  void run(words(["not lost"]));
  await vi.waitFor(() => expect(seen.isOver).toBe(true), { timeout: 5000 });
  const { cookie: next } = await startSession(db, user.id, "active", {});
  const again = await open("owner", { ...user, cookie: next.split(";")[0] });
  expect(again.now().draft).toEqual({ heroWords: ["not lost"] });
  await isSaved(again.seen);
  expect((await onServer()).draft).toEqual({ heroWords: ["not lost"] });
});

test("somebody who may no longer change things is told so", async () => {
  const { run, seen, user, now } = await open("editor");
  await db.run(sql`update users set role = 'viewer' where id = ${user.id}`);
  expect(await run(words(["too late"]))).toBe(false);
  expect(seen.lost).toHaveLength(1);
  expect(now().draft).toEqual({});
});

test("the published versions are loaded when they are needed", async () => {
  const { run, store, now } = await open("owner");
  void run(words(["one"]));
  await run({ ...publish, note: "First" });
  await run(words(["two"]));
  await run({ ...publish, note: "Second" });
  const other = await open("viewer");
  expect(other.now().versions).toEqual([]);
  expect((await other.store.loadAll()).versions.map(({ note, by }) => [note, by])).toEqual([
    ["Second", "Test owner"],
    ["First", "Test owner"],
  ]);
  await store.loadAll();
  expect(now().versions).toHaveLength(2);
});

const text = (key: string, value: string, now: Workspace): Operation => ({
  type: "site.set",
  key: "text",
  value: { ...withChanges(now.draft).text, [key]: value },
  note: `Changed ${key}`,
});

test("two people who write different texts at the same time both keep theirs", async () => {
  const first = await open("owner");
  const second = await open("editor");
  cookie = first.user.cookie;
  first.run(text("home.hero.line1", "From the first", first.now())).catch(() => {});
  await isSaved(first.seen);
  cookie = second.user.cookie;
  expect(await second.run(text("home.hero.line2", "from the second", second.now()))).toBe(true);
  expect(second.seen.lost).toEqual([]);
  expect((await onServer()).draft.text).toEqual({ "home.hero.line1": "From the first", "home.hero.line2": "from the second" });
});

test("an upload is not lost when somebody changes another video meanwhile", async () => {
  const first = await open("owner");
  const second = await open("editor");
  const library = (now: Workspace) => withChanges(now.draft).media;
  cookie = second.user.cookie;
  const [video] = library(second.now());
  await second.run({
    type: "site.set",
    key: "media",
    value: library(second.now()).map((item) => (item === video ? { ...item, title: "New title" } : item)),
    note: "",
  });
  cookie = first.user.cookie;
  const upload = { ...video, id: "upload", title: "Upload" };
  expect(await first.run({ type: "site.set", key: "media", value: [upload, ...library(first.now())], note: "" })).toBe(true);
  const media = (await onServer()).draft.media!;
  expect(media[0].title).toBe("Upload");
  expect(media.find(({ id }) => id === video.id)?.title).toBe("New title");
});

test("what was typed while a save was on its way is there again after the tab was closed", async () => {
  const { store, run, user } = await open("owner");
  // The first request arrives, but its answer never comes back
  let arrived = () => {};
  const isThere = new Promise<void>((resolve) => (arrived = resolve));
  const real = globalThis.fetch;
  trouble.push(async () => {
    const { key, body } = sent[0];
    await real("/api/v1/changes", { method: "POST", body: JSON.stringify(body), headers: { "Idempotency-Key": key, "Content-Type": "application/json" } });
    arrived();
    return new Promise<Response>(() => {});
  });
  void run(words(["first"]));
  store.flush();
  await isThere;
  void run({ type: "site.set", key: "name", value: "Typed at the end", note: "Changed the name" });
  store.flush(true);

  const again = await open("owner", user);
  await isSaved(again.seen);
  expect(again.seen.lost).toEqual([]);
  expect((await onServer()).draft).toEqual({ heroWords: ["first"], name: "Typed at the end" });
});

/** The first article with another text */
const article = (body: string): Operation => ({
  type: "site.set",
  key: "posts",
  value: defaults.posts.map((post, i) => (i ? post : { ...post, body })),
  note: "Changed an article",
});

test("the text of an article that somebody else has changed as well can still be copied", async () => {
  const slow = await open("owner");
  const fast = await open("editor");
  expect(await fast.run(article("Theirs."))).toBe(true);
  cookie = slow.seen.cookie;
  expect(await slow.run(article("A long text of ours."))).toBe(false);
  expect(slow.seen.lost).toEqual([{ text: "Changed an article", reason: expect.stringContaining("Somebody else"), typed: "A long text of ours." }]);
  expect(withChanges((await onServer()).draft).posts[0].body).toBe("Theirs.");
});

test("an article that never arrived before the tab was closed can be copied, if it was changed meanwhile", async () => {
  const { store, run, user } = await open("owner");
  trouble.push(() => new Promise<Response>(() => {}));
  void run(article("Typed on the way."));
  store.flush();
  await vi.waitFor(() => expect(sent).toHaveLength(1));
  store.flush(true);

  // The other one works in a browser of their own
  const kept = localStorage.getItem("clipbomber-unsent")!;
  const other = await open("editor");
  expect(await other.run(article("Theirs."))).toBe(true);
  localStorage.setItem("clipbomber-unsent", kept);
  const again = await open("owner", user);
  expect(again.seen.lost).toEqual([expect.objectContaining({ text: "Changed an article", typed: "Typed on the way." })]);
  expect(withChanges(again.now().draft).posts[0].body).toBe("Theirs.");
});

test("what the server does not take is still there after the tab was closed", async () => {
  const { store, run, user, seen } = await open("owner");
  const long = "word ".repeat(9000);
  void run(article(long));
  await vi.waitFor(() => expect(seen.status?.state).toBe("refused"), { timeout: 5000 });
  store.flush(true);

  const again = await open("owner", user);
  await vi.waitFor(() => expect(again.seen.status?.state).toBe("refused"), { timeout: 5000 });
  expect(withChanges(again.now().draft).posts[0].body).toBe(long);
  expect(await again.run(article("Short now."))).toBe(true);
  expect(withChanges((await onServer()).draft).posts[0].body).toBe("Short now.");
  expect(localStorage.getItem("clipbomber-unsent")).toBeNull();
});

test("a refusal that arrives while the tab is hidden is kept, until somebody gives the change up", async () => {
  const { store, run, user, seen } = await open("owner");
  const long = "word ".repeat(9000);
  void run(article(long));
  store.flush(true);
  await vi.waitFor(() => expect(seen.status?.state).toBe("refused"), { timeout: 5000 });
  // Something else is saved meanwhile
  expect(await run(words(["fine"]))).toBe(true);

  const again = await open("owner", user);
  await vi.waitFor(() => expect(again.seen.status?.state).toBe("refused"), { timeout: 5000 });
  expect(withChanges(again.now().draft).posts[0].body).toBe(long);
  again.store.flush(true);
  again.store.dropRefused();
  expect(localStorage.getItem("clipbomber-unsent")).toBeNull();
  const last = await open("owner", user);
  expect(withChanges(last.now().draft).posts[0].body).toBe(defaults.posts[0].body);
  expect(last.seen.lost).toEqual([]);
});

test("the words to copy are one's own, also if others have changed something else in the same part", async () => {
  const { store, run, user, now } = await open("owner");
  const texts = (part: Record<string, string>, from: Workspace): Operation => ({
    type: "site.set",
    key: "text",
    value: { ...withChanges(from.draft).text, ...part },
    note: "Changed a text",
  });
  trouble.push(() => new Promise<Response>(() => {}));
  void run(texts({ "about.top.text": "Ours." }, now()));
  store.flush();
  await vi.waitFor(() => expect(sent).toHaveLength(1));
  store.flush(true);
  const kept = localStorage.getItem("clipbomber-unsent")!;
  const other = await open("editor");
  expect(await other.run(texts({ "home.hero.text": "Theirs." }, other.now()))).toBe(true);
  localStorage.setItem("clipbomber-unsent", kept);
  const again = await open("owner", user);
  expect(again.seen.lost).toEqual([expect.objectContaining({ typed: "Ours." })]);
});
