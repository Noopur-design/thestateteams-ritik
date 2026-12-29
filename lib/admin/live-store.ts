import { api, apiAll, ApiFailure } from "./api";
import { firstBusiness } from "./first-workspace";
import { canOpen } from "./policy";
import { withChanges } from "@/lib/cms/defaults";
import type { SiteDoc } from "@/lib/cms/types";
import { apply, entryOf, isAboutSite, isSame, joined, rowsOf, type Operation, type SiteState, type Versions } from "./site-state";
import type { Area, Business, Client, Lead, Paper, Role, Version, Workspace } from "./types";

/*
 * The panel with a database. It shows every change at once and sends it to the server a moment later: one request at a time, in the
 * order the changes were made, and again with the same key when the connection was lost. The screens notice nothing of this.
 */

/** How long typing is collected before it is sent, in milliseconds */
const DELAY = 1000;
/** Operations in one request */
const MOST = 50;
const LONGEST_PAUSE = 30_000;
/** Coming back to the window again and again does not load everything each time */
const FRESH_FOR = 10_000;

export type Unsaved = { text: string; reason: string; /** The words that were typed, so that they can be copied */ typed?: string };
export type SaveStatus = {
  /** offline: is tried again. refused: the server does not take it like this, so it has to be corrected. */
  state: "saved" | "saving" | "offline" | "refused";
  refused: Unsaved[];
  /** What was published last has not reached the visitors yet */
  isPublishing: boolean;
  /** The same for the switches, such as the kill switch */
  isSwitching: boolean;
};
type Item = { operation: Operation; settle: ((isSaved: boolean) => void)[]; /** What was typed, if the tab was closed since */ typed?: string };
type Refused = Item & { reason: string };
type Account = { id: string; name: string; role: Role };
type Listeners = {
  onChange: (workspace: Workspace) => void;
  onStatus: (status: SaveStatus) => void;
  /** Changes that were given up. What the server has is shown again. */
  onLost: (lost: Unsaved[]) => void;
  /** The session has ended */
  onEnd: () => void;
};

/* Reading */

type Row<T> = T & { version: number };
type Loaded = { workspace: Workspace; versions: Versions };

const loadVersions = async (): Promise<Version[]> =>
  (await apiAll<Omit<Version, "at" | "by"> & { createdAt: string; author: string }>("versions", 10)).map(({ createdAt, author, ...version }) => ({
    ...version,
    at: createdAt,
    by: author,
  }));

async function load(role: Role): Promise<Loaded> {
  const hasOffice = canOpen(role, "office");
  const [site, log, clients, leads, papers, business] = await Promise.all([
    api<SiteState & { versions: Versions }>("site"),
    api<{ id: string; createdAt: string; author: string; text: string; area: Area }[]>("audit-log?limit=200"),
    hasOffice ? apiAll<Row<Client>>("clients") : [],
    hasOffice ? apiAll<Row<Lead>>("enquiries") : [],
    hasOffice ? apiAll<Row<Paper>>("papers") : [],
    hasOffice ? api<Row<Business>>("business") : undefined,
  ]);
  const versions: Versions = { ...site.data.versions };
  /** The versions are kept apart, so that the screens work with the same entries as in the demo */
  const take = <T extends { version: number }>(row: T, name: string) => {
    const { version, ...entry } = row;
    versions[name] = version;
    return entry;
  };
  return {
    versions,
    workspace: {
      format: 1,
      draft: site.data.draft,
      live: site.data.live,
      versions: [],
      office: {
        business: business ? take(business.data, "business") : firstBusiness(),
        clients: clients.map((row) => take(row, `client/${row.id}`)),
        leads: leads.map((row) => take(row, `enquiry/${row.id}`)),
        papers: papers.map((row) => take(row, `paper/${row.id}`)),
      },
      team: [],
      log: log.data.map(({ createdAt, author, ...entry }) => ({ ...entry, at: createdAt, by: author })),
    },
  };
}

/* Writing */

/** Without what the server decides by itself */
function forServer(operation: Operation): Operation {
  if (!("entry" in operation)) return operation;
  const { createdAt: _createdAt, isExample: _isExample, business: _business, ...entry } = operation.entry as Paper;
  return { ...operation, entry } as Operation;
}
const isPublish = ({ type }: Operation) => type === "site.publish";
const unsaved = (operation: Operation, reason: string): Unsaved => ({
  text: isPublish(operation) ? `Not published${operation.note && `: ${operation.note}`}` : entryOf(operation).text,
  reason,
});
const isWaitingAnyway = ({ status, code }: ApiFailure) => [0, 408, 429, 500, 502, 503, 504].includes(status) || code === "in_progress";
/** The same change on top of what somebody else has saved meanwhile, or undefined when both changed the same thing */
function onTopOf(operation: Operation, before: Workspace, fresh: Workspace): Operation | undefined {
  switch (operation.type) {
    case "site.set": {
      const [first, theirs] = [before, fresh].map(({ draft }) => withChanges(draft)[operation.key]);
      const value = joined(first, operation.value, theirs);
      return value === undefined ? undefined : { ...operation, value };
    }
    case "client.save":
    case "enquiry.save": {
      const list = operation.type === "client.save" ? "clients" : "leads";
      const [first, theirs] = [before, fresh].map(({ office }) => office[list].find(({ id }) => id === operation.entry.id));
      const entry = first && theirs && joined<Client | Lead>(first, operation.entry, theirs);
      return entry && ({ ...operation, entry } as Operation);
    }
    case "business.save": {
      const isTheirs = (key: string) => !isSame(before.office.business[key as keyof Business], fresh.office.business[key as keyof Business]);
      return Object.keys(operation.fields).some(isTheirs) ? undefined : operation;
    }
    // Publishing relies on everything that was on the screen, and the lines of a paper belong together
    default:
      return undefined;
  }
}
/** The text that somebody has written and that is now given up */
function typedIn(operation: Operation, before: Workspace | undefined) {
  if (operation.type !== "site.set" || !before) return undefined;
  const old = withChanges(before.draft);
  if (operation.key === "text") return Object.entries(operation.value as SiteDoc["text"]).find(([key, value]) => value !== old.text[key])?.[1];
  if (operation.key !== "posts") return undefined;
  const words = (operation.value as SiteDoc["posts"]).flatMap((post) => {
    const first = old.posts.find(({ id }) => id === post.id);
    return (["title", "description", "body"] as const).flatMap((key) => (post[key].trim() && post[key] !== first?.[key] ? post[key] : []));
  });
  return words.join("\n\n") || undefined;
}
/** Which operations the server does not take, or none if it says nothing about that */
function refusedIn({ fields, details }: ApiFailure) {
  const { operation } = (details ?? {}) as { operation?: number };
  const named = Object.keys(fields).flatMap((path) => path.match(/^operations\.(\d+)/)?.[1] ?? []);
  return new Set([...named.map(Number), ...(operation === undefined ? [] : [operation])]);
}
const reasonFor = ({ fields, message }: ApiFailure, i: number) => Object.entries(fields).find(([path]) => path.startsWith(`operations.${i}.`))?.[1] ?? message;

type Request = { key: string; body: { operations: Operation[]; versions: Versions } };
/** What was not on the server when the tab closed. It stays in this browser until the panel is opened again, or for a day. */
const UNSENT = "clipbomber-unsent";
type Unsent = {
  account: string;
  at: number;
  request?: Request;
  /** The text in each operation of the request. Later nobody knows any more what stood there before. */
  sent: (string | null)[];
  waiting: { operation: Operation; typed: string | null }[];
  versions: Versions;
};
/** Some browsers refuse their storage, or have no room. Then only the last moment before closing is not kept. */
function inStorage<T>(work: () => T): T | undefined {
  try {
    return work();
  } catch {
    return undefined;
  }
}
const forgetUnsent = () => void inStorage(() => localStorage.removeItem(UNSENT));
const isKept = () => !!inStorage(() => localStorage.getItem(UNSENT));
function takeUnsent(account: string) {
  const found = inStorage(() => JSON.parse(localStorage.getItem(UNSENT) ?? "null") as Unsent | null);
  forgetUnsent();
  return found?.account === account && Date.now() - found.at < 86_400_000 ? found : undefined;
}

/** What somebody had not sent yet when their session ended. It goes on after they have logged in again. */
let left: { account: string; items: Item[]; versions: Versions } | undefined;

export type LiveStore = ReturnType<typeof openLiveStore>;
export function openLiveStore({ id: account, name, role }: Account, { onChange, onStatus, onLost, onEnd }: Listeners) {
  /** As the server has it */
  let server: Workspace | undefined;
  let versions: Versions = {};
  /** With everything that is not sent yet */
  let shown: Workspace | undefined;
  let waiting: Item[] = [];
  let sending: Item[] = [];
  /** The request that is on its way */
  let request: Request | undefined;
  let refused: Refused[] = [];
  let hasVersions = false;
  let isLoading = false;
  let isOffline = false;
  let isOver = false;
  let loadedAt = 0;
  /** Goes up with every change, so that an answer from before it is not used */
  let moment = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let wake = () => {};

  const isBusy = () => isLoading || waiting.length + sending.length > 0;
  const report = () =>
    onStatus({
      state: refused.length ? "refused" : isOffline ? "offline" : isBusy() ? "saving" : "saved",
      refused: refused.map(({ operation, reason }) => unsaved(operation, reason)),
      isPublishing: [...sending, ...waiting].some(({ operation }) => isPublish(operation)),
      isSwitching: [...sending, ...waiting].some(({ operation }) => operation.type === "site.publish" && operation.parts?.includes("switches")),
    });
  /** Shows what the server has, with everything that is still on its way */
  const show = () => {
    if (!server) return;
    shown = [...refused, ...sending, ...waiting].reduce((now, { operation }) => apply(now, operation, name), server);
    onChange(shown);
  };
  const pause = (time: number) =>
    new Promise<void>((resolve) => {
      wake = resolve;
      setTimeout(resolve, time);
    });
  const settle = (items: Item[], isSaved: boolean) => items.forEach((item) => item.settle.forEach((tell) => tell(isSaved)));

  const close = () => {
    forgetUnsent();
    const items = [...refused, ...sending, ...waiting];
    if (!isOver && items.length) left = { account, items, versions };
    isOver = true;
    clearTimeout(timer);
    wake();
  };
  const end = () => {
    close();
    onEnd();
  };

  /** Asks until the server answers, or `most` times if it only says that something is broken. Undefined when the store was closed. */
  async function reach<T>(ask: () => Promise<T>, most = Infinity): Promise<T | undefined> {
    let failures = 0;
    for (let tries = 0; !isOver; tries++)
      try {
        const answer = await ask();
        isOffline = false;
        return isOver ? undefined : answer;
      } catch (error) {
        if (isOver) return;
        if (!(error instanceof ApiFailure) || !isWaitingAnyway(error) || (error.status === 500 && failures++ >= most)) throw error;
        isOffline = true;
        report();
        await pause(Math.min(LONGEST_PAUSE, DELAY * 2 ** tries));
      }
  }

  /**
   * Takes over a new state of the server. Where somebody else has changed the same row, both changes are joined if they are about
   * different things in it. Otherwise ours is given up. With a `reason`, the server has refused what was `hit`.
   */
  function takeOver(fresh: Loaded, hit: Item[] = [], reason?: string) {
    const isChanged = (row: string) => (versions[row] ?? 0) !== (fresh.versions[row] ?? 0);
    /** A paper that was sent keeps the details of that day, so new ones do not matter to it */
    const wasSent = ({ operation }: Item) =>
      operation.type === "paper.save" && server?.office.papers.some(({ id, status }) => id === operation.entry.id && status !== "draft");
    const reliesOn = (item: Item) => rowsOf(item.operation, { ...versions, ...fresh.versions }).filter((row) => row !== "business" || !wasSent(item));
    const isInTheWay = (item: Item) => hit.includes(item) || reliesOn(item).some(isChanged);
    const lost: Item[] = [];
    const keep = <T extends Item>(items: T[]) =>
      items.flatMap((item) => {
        if (!isInTheWay(item)) return [item];
        const operation = reason === undefined && server && onTopOf(item.operation, server, fresh.workspace);
        if (operation) return [{ ...item, operation }];
        lost.push(item);
        return [];
      });
    refused = keep(refused);
    waiting = keep(waiting);
    const before = server;
    fresh.workspace.versions = server?.versions ?? [];
    ({ workspace: server, versions } = fresh);
    loadedAt = Date.now();
    settle(lost, false);
    const why = reason ?? "Somebody else changed the same thing in the meantime. You see their version now.";
    if (lost.length) onLost(lost.map(({ operation, typed }) => ({ ...unsaved(operation, why), typed: typed ?? typedIn(operation, before) })));
    show();
  }
  async function reload(hit?: Item[], reason?: string) {
    isLoading = true;
    report();
    try {
      const fresh = await reach(() => load(role));
      isLoading = false;
      if (fresh) takeOver(fresh, hit, reason);
      if (fresh && hasVersions) await loadAllVersions();
      report();
    } catch {
      isLoading = false;
      // Logged out, or with another role than before. Either way the login has to look again.
      end();
    }
  }
  async function loadAllVersions() {
    const list = await loadVersions();
    if (!server) return;
    server = { ...server, versions: list };
    show();
  }

  async function send(isLast = false) {
    clearTimeout(timer);
    timer = undefined;
    if (isOver || isLoading || sending.length || !waiting.length) return;
    sending = waiting.splice(0, MOST);
    report();
    const rows = new Set(sending.flatMap(({ operation }) => rowsOf(operation, versions)));
    const body = {
      operations: sending.map(({ operation }) => forServer(operation)),
      versions: Object.fromEntries(Object.entries(versions).filter(([row]) => rows.has(row))),
    };
    const key = crypto.randomUUID();
    request = { key, body };
    // Only the first try may have to outlive the tab
    let isClosing = isLast;
    const ask = () => {
      const isFirst = isClosing;
      isClosing = false;
      return api<{ versions: Versions }>("changes", { method: "POST", body, key, isLast: isFirst });
    };
    try {
      const answer = await reach(ask, 3);
      if (!answer) return;
      const done = sending;
      sending = [];
      versions = Object.fromEntries(Object.entries({ ...versions, ...answer.data.versions }).filter(([, version]) => version));
      server = done.reduce((now, { operation }) => apply(now, operation, name), server!);
      settle(done, true);
    } catch (error) {
      await giveBack(error instanceof ApiFailure ? error : new ApiFailure(500, "internal", "Something went wrong. Please try again."));
    }
    isOffline = false;
    request = undefined;
    if (isOver) return;
    // The tab may be hidden by now, and then nobody says again that it is closing
    if (isKept()) keepUnsent();
    report();
    if (waiting.length) plan(0);
  }
  /** The tab may be closing while something is on its way or has to wait for it */
  function keepUnsent() {
    if (isOver) return;
    if (!(sending.length + refused.length + waiting.length)) return forgetUnsent();
    const textOf = ({ operation, typed }: Item) => typed ?? typedIn(operation, server) ?? null;
    const unsent: Unsent = {
      account,
      at: Date.now(),
      request,
      sent: sending.map(textOf),
      waiting: [...refused, ...waiting].map((item) => ({ operation: item.operation, typed: textOf(item) })),
      versions,
    };
    inStorage(() => localStorage.setItem(UNSENT, JSON.stringify(unsent)));
  }
  /** What was kept when the tab closed. The request goes out again with its old key, so it acts once. */
  async function bringBack({ request: old, sent = [], waiting: kept = [], versions: known }: Unsent) {
    versions = known;
    waiting = kept.map(({ operation, typed }) => ({ operation, settle: [], typed: typed ?? undefined }));
    if (!old) return;
    try {
      const answer = await reach(() => api<{ versions: Versions }>("changes", { method: "POST", ...old }), 3);
      versions = { ...versions, ...answer?.data.versions };
    } catch (error) {
      if (!(error instanceof ApiFailure) || error.status === 401) return;
      onLost(old.body.operations.map((operation, i) => ({ ...unsaved(operation, error.message), typed: sent[i] ?? undefined })));
    }
  }

  /** The server has said no */
  async function giveBack(failure: ApiFailure) {
    const items = sending;
    if (failure.status === 401) return end();
    sending = [];
    const named = refusedIn(failure);
    if (failure.code === "conflict" || failure.status === 403) {
      waiting = [...items, ...waiting];
      return reload(named.size ? items.filter((_, i) => named.has(i)) : items, failure.code === "conflict" ? undefined : failure.message);
    }
    // The rest is sent again without these. They stay on the screen until somebody corrects them.
    const bad = items.flatMap((item, i) => (!named.size || named.has(i) ? { ...item, reason: reasonFor(failure, i) } : []));
    refused = [...refused, ...bad.filter(({ operation }) => !isPublish(operation))];
    waiting = [...items.filter((_, i) => named.size && !named.has(i)), ...waiting];
    // Publishing without them would show visitors something else than what is on the screen here
    const isHeld = (item: Item) => isPublish(item.operation) && bad.some(({ operation }) => isAboutSite(operation));
    const held = [...bad.filter(({ operation }) => isPublish(operation)), ...waiting.filter(isHeld)];
    waiting = waiting.filter((item) => !isHeld(item));
    settle(held, false);
    if (held.length) onLost(held.map(({ operation }) => unsaved(operation, bad[0].reason)));
    show();
  }

  const plan = (delay: number) => {
    if (delay && timer) return;
    clearTimeout(timer);
    timer = setTimeout(() => void send(), delay);
  };

  /** Typing in one field becomes one operation */
  function join({ operation }: Item): Operation | undefined {
    const last = waiting.at(-1)?.operation;
    if (!last || last.type !== operation.type || last.note !== operation.note || isPublish(operation)) return;
    if (last.type === "business.save" && operation.type === "business.save") return { ...operation, fields: { ...last.fields, ...operation.fields } };
    return ("value" in operation || "entry" in operation) && isSame(rowsOf(last, {}), rowsOf(operation, {})) ? operation : undefined;
  }
  function add(item: Item) {
    let { operation } = item;
    if (operation.type === "site.discard") refused = refused.filter((old) => !isAboutSite(old.operation));
    else if (!isPublish(operation)) {
      // The new value replaces the one that was refused
      const [row] = rowsOf(operation, {});
      const old = refused.find((entry) => rowsOf(entry.operation, {})[0] === row);
      refused = refused.filter((entry) => entry !== old);
      if (operation.type === "business.save" && old?.operation.type === "business.save")
        operation = { ...operation, fields: { ...old.operation.fields, ...operation.fields } };
    }
    const next = { ...item, operation };
    const joined = join(next);
    if (joined) waiting = [...waiting.slice(0, -1), { operation: joined, settle: [...waiting.at(-1)!.settle, ...item.settle] }];
    else waiting = [...waiting, next];
    shown = apply(shown!, operation, name);
  }

  report();
  if (left?.account === account) {
    waiting = left.items;
    versions = left.versions;
  }
  left = undefined;
  const unsent = takeUnsent(account);

  return {
    /** Opens the state of the server */
    start: async () => {
      if (unsent && !waiting.length) await bringBack(unsent);
      await reload();
      if (waiting.length) plan(0);
    },
    latest: () => shown,
    /** Does something at once and says later whether the server has kept it */
    run: (operations: Operation[]) =>
      new Promise<boolean>((resolve) => {
        if (!shown || !operations.length) return resolve(true);
        const problem = refused.find(({ operation }) => isAboutSite(operation));
        const publish = operations.find(isPublish);
        if (publish && problem) {
          onLost([unsaved(publish, `First correct this: ${entryOf(problem.operation).text}. ${problem.reason}`)]);
          return resolve(false);
        }
        moment++;
        operations.forEach((operation, i) => add({ operation, settle: i === operations.length - 1 ? [resolve] : [] }));
        onChange(shown);
        report();
        // Publishing and the kill switch do not wait
        plan(publish ? 0 : DELAY);
      }),
    /** Shows what others have changed, when nothing of our own is on its way */
    refresh: async () => {
      if (!server || isOver || isBusy() || refused.length || Date.now() - loadedAt < FRESH_FOR) return;
      const before = moment;
      const fresh = await load(role).catch((error) => {
        if (error instanceof ApiFailure && [401, 403].includes(error.status)) end();
      });
      if (!fresh || isOver || before !== moment || isBusy()) return;
      const isNew = !isSame(fresh.versions, versions) || fresh.workspace.log[0]?.id !== server.log[0]?.id;
      loadedAt = Date.now();
      if (!isNew) return;
      takeOver(fresh);
      if (hasVersions) await loadAllVersions().catch(() => undefined);
    },
    /** Everything, with the published versions, which are only loaded when somebody asks for them */
    loadAll: async () => {
      hasVersions = true;
      await loadAllVersions();
      return shown!;
    },
    /** Sends once more what the server did not take */
    tryAgain: () => {
      waiting = [...refused.map(({ operation, settle: tell }) => ({ operation, settle: tell })), ...waiting];
      refused = [];
      report();
      plan(0);
    },
    /** Forgets what the server does not take */
    dropRefused: () => {
      settle(refused, false);
      refused = [];
      if (isKept()) keepUnsent();
      show();
      report();
    },
    hasUnsaved: () => refused.length + waiting.length + sending.length > 0,
    /** Sends what is waiting now. `isLast`: the tab may be closing. */
    flush: (isLast?: boolean) => {
      wake();
      void send(isLast);
      if (isLast) keepUnsent();
    },
    close,
  };
}
