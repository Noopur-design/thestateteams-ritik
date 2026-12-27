import { defaults, withChanges } from "@/lib/cms/defaults";
import type { SiteDoc } from "@/lib/cms/types";
import { counterAfter } from "./numbers";
import type { Area, Business, Client, Lead, Office, Paper, Version, Workspace } from "./types";

/*
 * Everything that can be changed in the panel, as a list of operations. The panel uses it to show a change at once, in the demo and with
 * a database. The server uses the same rules to keep it, see lib/server/data.
 */

export type SiteKey = keyof SiteDoc;
export type SiteChanges = Partial<SiteDoc>;
export type SiteState = { draft: SiteChanges; live: SiteChanges };

/** `note` is the line in the history, e.g. "Changed the prices" */
export type Operation = { note: string } & (
  | { type: "site.set"; key: SiteKey; value: SiteDoc[SiteKey] }
  | { type: "site.unset"; key: SiteKey }
  /** `parts`: only these, e.g. the kill switch, which does not wait for the rest. Here the note belongs to the version and may be empty. */
  | { type: "site.publish"; parts?: SiteKey[] }
  | { type: "site.discard" }
  | { type: "client.save"; entry: Client }
  | { type: "enquiry.save"; entry: Lead }
  | { type: "paper.save"; entry: Paper }
  | { type: "client.delete" | "enquiry.delete" | "paper.delete"; id: string }
  /** Only what was changed, so that nothing else is written over */
  | { type: "business.save"; fields: Partial<Business> }
);
type Site = Extract<Operation, { type: `site.${string}` }>;
export type OfficeOperation = Exclude<Operation, Site>;
export const isAboutSite = (operation: Operation): operation is Site => operation.type.startsWith("site.");

/** These are changed on the screens Settings and Kill switch, which are not open to everybody */
const systemParts: SiteKey[] = ["name", "description", "contact", "examples", "social", "switches"];
/** The part of the panel that somebody has to be allowed to change */
export function areaOf(operation: Operation): Area {
  if (operation.type === "business.save") return "system";
  if (!isAboutSite(operation)) return "office";
  const keys = "key" in operation ? [operation.key] : "parts" in operation ? (operation.parts ?? []) : [];
  return keys.some((key) => systemParts.includes(key)) ? "system" : "site";
}

/** The version of every row, as the server counts it: { "draft/pricing": 3, "client/<id>": 1, business: 2 }. A row that is not here does not exist. */
export type Versions = Record<string, number>;
const isSiteRow = (row: string) => /^(draft|live)\//.test(row);
/** The rows that an operation writes or relies on. Publishing relies on everything, because somebody has looked at all of it before. */
export function rowsOf(operation: Operation, known: Versions): string[] {
  switch (operation.type) {
    case "site.set":
      return [`draft/${operation.key}`, ...(operation.key === "media" ? ["live/media"] : [])];
    case "site.unset":
      return [`draft/${operation.key}`];
    case "site.publish":
      return operation.parts?.flatMap((key) => [`draft/${key}`, `live/${key}`]) ?? Object.keys(known).filter(isSiteRow);
    case "site.discard":
      return Object.keys(known).filter(isSiteRow);
    case "business.save":
      return ["business"];
    case "paper.save":
      // What was sent keeps our details, so they have to be the ones that this person has seen
      return [`paper/${operation.entry.id}`, ...(operation.entry.status === "draft" ? [] : ["business"])];
    default:
      return [`${operation.type.split(".")[0]}/${"entry" in operation ? operation.entry.id : operation.id}`];
  }
}

/** The line in the history, and who may read it */
export const entryOf = (operation: Operation): { text: string; area: Area } => {
  const { type, note } = operation;
  if (type === "site.publish") return { area: "site", text: note ? `Published: ${note}` : "Published the changes" };
  return { area: isAboutSite(operation) ? "site" : "office", text: note };
};
/** Typing in one field is one change, not one for every letter */
export const SAME_CHANGE = 5 * 60_000;

/** Whether two values say the same. The order of the keys does not count, because a database does not keep it. */
export function isSame(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false;
  const [first, second] = [a as Record<string, unknown>, b as Record<string, unknown>];
  return [...new Set([...Object.keys(first), ...Object.keys(second)])].every((key) => isSame(first[key], second[key]));
}

/** Of texts and search results, only what differs from the code is kept, so that later corrections in the code still arrive */
function ownOf(key: SiteKey, value: SiteDoc[SiteKey]) {
  if (key !== "text" && key !== "seo") return value;
  const first: Record<string, unknown> = defaults[key];
  return Object.fromEntries(Object.entries(value).filter(([name, entry]) => !isSame(entry, first[name])));
}
type Dict = Record<string, unknown>;
const isDict = (value: unknown): value is Dict => !!value && typeof value === "object" && !Array.isArray(value);
const nameOf = (entry: unknown) => (isDict(entry) ? (entry.id ?? entry.slug) : undefined);
const isNamedList = (value: unknown): value is Dict[] => Array.isArray(value) && value.every((entry) => typeof nameOf(entry) === "string");
const CLASH = Symbol("clash");

function join(before: unknown, own: unknown, theirs: unknown): unknown {
  if (isSame(own, before)) return theirs;
  if (isSame(theirs, before) || isSame(own, theirs)) return own;
  if (isDict(own) && isDict(theirs) && isDict(before)) {
    const keys = [...new Set([...Object.keys(theirs), ...Object.keys(own)])];
    const entries = keys.map((key) => [key, join(before[key], own[key], theirs[key])] as const);
    return entries.some(([, value]) => value === CLASH) ? CLASH : Object.fromEntries(entries.filter(([, value]) => value !== undefined));
  }
  if (isNamedList(own) && isNamedList(theirs) && isNamedList(before)) {
    const [first, mine, other] = [before, own, theirs].map((list) => new Map(list.map((entry) => [nameOf(entry), entry])));
    // The order of what all three have. Only one of the two may have changed it.
    const order = (list: Dict[]) => list.map(nameOf).filter((name) => first.has(name) && mine.has(name) && other.has(name));
    const [isMoved, isMovedThere] = [own, theirs].map((list) => !isSame(order(list), order(before)));
    if (isMoved && isMovedThere) return CLASH;
    const names = [...new Set([...(isMoved ? own : theirs), ...(isMoved ? theirs : own)].map(nameOf))];
    // What was added in the panel stands in front
    const added = names.filter((name) => !first.has(name) && !(isMoved ? mine : other).has(name));
    const list = [...added, ...names.filter((name) => !added.includes(name))].map((name) => join(first.get(name), mine.get(name), other.get(name)));
    return list.includes(CLASH) ? CLASH : list.filter((entry) => entry !== undefined);
  }
  return CLASH;
}
/**
 * Joins what two people changed at the same time, compared with how it was before: other texts, other videos of the library, other fields
 * of a client. Undefined when both changed the same thing in different ways.
 */
export function joined<T>(before: T, own: T, theirs: T): T | undefined {
  const value = join(before, own, theirs);
  return value === CLASH ? undefined : (value as T);
}

/** One part of the draft, changed */
export function withPart(site: SiteState, key: SiteKey, value: SiteDoc[SiteKey]): SiteState {
  const draft = { ...site.draft, [key]: ownOf(key, value) };
  if (key !== "media") return { ...site, draft };
  // What was uploaded belongs to the library at once. Discarding other changes must not throw it away.
  const known = withChanges(site.live).media;
  const added = draft.media!.filter(({ id }) => !known.some((item) => item.id === id));
  return { draft, live: added.length ? { ...site.live, media: [...added, ...known] } : site.live };
}
function withoutPart(site: SiteState, key: SiteKey): SiteState {
  const { [key]: _gone, ...draft } = site.draft;
  return { ...site, draft };
}
/** What visitors see after publishing */
function published({ draft, live }: SiteState, parts?: SiteKey[]): SiteChanges {
  if (!parts) return draft;
  const others = Object.entries(live).filter(([key]) => !parts.includes(key as SiteKey));
  return Object.fromEntries([...others, ...Object.entries(draft).filter(([key]) => parts.includes(key as SiteKey))]);
}

export function changeSite(site: SiteState, operation: Site): SiteState {
  switch (operation.type) {
    case "site.set":
      return withPart(site, operation.key, operation.value);
    case "site.unset":
      return withoutPart(site, operation.key);
    case "site.publish":
      return { ...site, live: published(site, operation.parts) };
    case "site.discard":
      return { ...site, draft: site.live };
  }
}

/** The parts of the site that differ from what is published */
export function unpublishedIn({ draft, live }: SiteState): SiteKey[] {
  const keys = [...new Set([...Object.keys(draft), ...Object.keys(live)])] as SiteKey[];
  const [before, after] = [withChanges(live), withChanges(draft)];
  // The order of the library is no change
  const inOrder = ({ media }: SiteDoc) => media.toSorted((a, b) => (a.id < b.id ? -1 : 1));
  return keys.filter((key) => !(key === "media" ? isSame(inOrder(before), inOrder(after)) : isSame(before[key], after[key])));
}

const MOST_VERSIONS = 30;
/** Turning a switch is a version too, but it does not push out the ones with real work in them */
export function withoutOldest<T extends { isSwitch?: boolean }>(versions: T[]): T[] {
  if (versions.length <= MOST_VERSIONS) return versions;
  const oldest = versions.findLast(({ isSwitch }, i) => isSwitch && i > 0) ?? versions[versions.length - 1];
  return versions.filter((version) => version !== oldest);
}

const listOf = { client: "clients", enquiry: "leads", paper: "papers" } as const;
type Kind = keyof typeof listOf;

function changeOffice(office: Office, operation: OfficeOperation): Office {
  if (operation.type === "business.save") return { ...office, business: { ...office.business, ...operation.fields } };
  const [kind, action] = operation.type.split(".") as [Kind, "save" | "delete"];
  const key = listOf[kind];
  const list = office[key] as { id: string }[];
  if (action === "delete") return { ...office, [key]: list.filter(({ id }) => id !== (operation as { id: string }).id) };
  const { entry } = operation as { entry: Client | Lead | Paper };
  const old = list.find(({ id }) => id === entry.id);
  const next = { ...office, [key]: old ? list.map((item) => (item === old ? entry : item)) : [entry, ...list] };
  // A number that was used is not proposed again
  if ("kind" in entry && entry.number !== (old as Paper | undefined)?.number) next.business = counterAfter(entry, office.business);
  return next;
}

const MOST_LOGS = 300;
/** Another line in the history */
export function withEntry(now: Workspace, { text, area }: { text: string; area: Area }, by: string): Workspace {
  const at = new Date().toISOString();
  const [last, ...older] = now.log;
  const entry = { id: crypto.randomUUID(), at, by, text, area };
  const isTyping = last?.text === text && last.by === by && Date.now() - Date.parse(last.at) < SAME_CHANGE;
  return { ...now, log: (isTyping ? [{ ...entry, id: last.id }, ...older] : [entry, ...now.log]).slice(0, MOST_LOGS) };
}

/** Everything as it is after one operation */
export function apply(before: Workspace, operation: Operation, by: string): Workspace {
  const now = withEntry(before, entryOf(operation), by);
  if (!isAboutSite(operation)) return { ...now, office: changeOffice(now.office, operation) };
  const { draft, live } = changeSite(now, operation);
  const next = { ...now, draft, live };
  if (operation.type !== "site.publish") return next;
  const version: Version = { id: crypto.randomUUID(), at: new Date().toISOString(), by, note: operation.note, changes: live, isSwitch: !!operation.parts };
  return { ...next, versions: withoutOldest([version, ...now.versions]) };
}

/** What has to be done to get from one list, or from one set of business details, to another */
export function officeOperations<K extends keyof Office>(key: K, before: Office[K], after: Office[K], note: string): Operation[] {
  if (key === "business") {
    const [old, now] = [before as Business, after as Business];
    const changed = Object.entries(now).filter(([name, value]) => !isSame(old[name as keyof Business], value));
    return changed.length ? [{ type: "business.save", fields: Object.fromEntries(changed), note }] : [];
  }
  const kind = (Object.keys(listOf) as Kind[]).find((name) => listOf[name] === key)!;
  const [old, now] = [before as { id: string }[], after as { id: string }[]];
  const known = new Map(old.map((entry) => [entry.id, entry]));
  const kept = new Set(now.map(({ id }) => id));
  return [
    ...now.filter((entry) => !isSame(known.get(entry.id), entry)).map((entry) => ({ type: `${kind}.save`, entry, note }) as Operation),
    ...old.filter(({ id }) => !kept.has(id)).map(({ id }) => ({ type: `${kind}.delete`, id, note }) as Operation),
  ];
}
/** What has to be done to make this the draft */
export const draftOperations = (now: SiteChanges, next: SiteChanges, note: string): Operation[] => [
  ...(Object.keys(next) as SiteKey[]).filter((key) => !isSame(now[key], next[key])).map((key) => ({ type: "site.set", key, value: next[key]!, note }) as const),
  ...(Object.keys(now) as SiteKey[]).filter((key) => !(key in next)).map((key) => ({ type: "site.unset", key, note }) as const),
];
