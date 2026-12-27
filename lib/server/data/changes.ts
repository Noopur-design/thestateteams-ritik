import "server-only";
import { counterAfter } from "@/lib/admin/numbers";
import { canWrite } from "@/lib/admin/policy";
import { areaOf, entryOf, isAboutSite, isSame, rowsOf, SAME_CHANGE, type OfficeOperation, type Operation, type Versions } from "@/lib/admin/site-state";
import type { Business, Client, Lead, Paper } from "@/lib/admin/types";
import { audit } from "@/lib/server/audit";
import { sql, type Db } from "@/lib/server/db";
import { ApiError, conflict, forbidden, fromDatabase, invalid } from "@/lib/server/errors";
import type { User } from "@/lib/server/sessions";
import { readBusiness, seal } from "./office";
import type { Changes } from "./schemas";
import { openSite } from "./site";

/** Any number, but always the same one */
const LOCK = 7240231;

/** Everything of one request, in the order it was done in the panel. Call it inside of a transaction: it is all or nothing. */
export async function runChanges(db: Db, user: User, { operations, versions }: Changes, requestId: string) {
  // A few people change something now and then. One request after the other is simple, and no two of them can block each other.
  await db.run(sql`select pg_advisory_xact_lock(${LOCK})`);
  const site = operations.some(isAboutSite) ? await openSite(db, user) : undefined;
  const changed: Versions = {};
  /** Refuses when somebody else was faster. 0: there is no such row. */
  const check = (row: string, version: number) => {
    // Changed by an operation before this one
    if (row in changed) return;
    if ((versions[row] ?? 0) !== version) throw conflict("Somebody else changed the same thing in the meantime.", "conflict", { row });
  };

  for (const [i, operation] of operations.entries()) {
    try {
      if (!canWrite(user.role, areaOf(operation))) throw forbidden();
      if (isAboutSite(operation)) {
        for (const row of rowsOf(operation, { ...versions, ...site!.versions })) check(row, site!.versions[row] ?? 0);
        await site!.change(operation);
      } else await changeOffice(db, operation, check, changed);
      await writeDown(db, operation, user, requestId);
    } catch (error) {
      throw withPlace(error, i);
    }
  }
  if (site) Object.assign(changed, await site.save());
  return changed;
}

/** Says which operation it was, so that the panel can keep the others */
function withPlace(error: unknown, operation: number) {
  const known = error instanceof ApiError ? error : fromDatabase(error);
  if (!known) return error;
  const { status, code, message, extra } = known;
  return new ApiError(status, code, message, { ...extra, details: { ...(extra.details as object | undefined), operation } });
}

/** Typing in one field arrives in many requests, but is one line in the history */
const typed: Operation["type"][] = ["site.set", "client.save", "enquiry.save", "business.save"];
async function writeDown(db: Db, operation: Operation, user: User, requestId: string) {
  const { text, area } = entryOf(operation);
  const { type } = operation;
  if (typed.includes(type)) {
    const rows = JSON.stringify(rowsOf(operation, {}));
    const last = await db.first<{ isSame: boolean }>(sql`
      select user_id = ${user.id} and event = ${type} and text = ${text} and details->'rows' = ${rows}::jsonb and at > now() - make_interval(secs => ${SAME_CHANGE / 1000}) as "isSame"
      from audit_log where area = ${area} order by id desc limit 1`);
    if (last?.isSame) return;
  }
  // The text comes from the panel. What was changed for certain is in the details.
  const details =
    operation.type === "paper.save"
      ? { row: `paper/${operation.entry.id}`, number: operation.entry.number, status: operation.entry.status }
      : { rows: operation.type === "site.publish" ? (operation.parts ?? "all") : rowsOf(operation, {}) };
  await audit(db, { area, event: type, text, user, requestId, details });
}

type Check = (row: string, version: number) => void;

async function changeOffice(db: Db, operation: OfficeOperation, check: Check, changed: Versions) {
  switch (operation.type) {
    case "client.save":
      return saveClient(db, operation.entry, check, changed);
    case "enquiry.save":
      return saveLead(db, operation.entry, check, changed);
    case "paper.save":
      return savePaper(db, operation.entry, check, changed);
    case "client.delete":
    case "enquiry.delete":
    case "paper.delete":
      return remove(db, operation, check, changed);
    case "business.save":
      return saveBusiness(db, operation.fields, check, changed);
  }
}

const tables = { client: sql`clients`, enquiry: sql`leads`, paper: sql`papers` };
/** Checks the version of a row and counts one further. A deleted row is still there for a while, but counts as gone. */
async function next(db: Db, kind: keyof typeof tables, id: string, check: Check, changed: Versions) {
  const row = `${kind}/${id}`;
  const old = await db.first<{ version: number; isGone: boolean }>(
    sql`select version, deleted_at is not null as "isGone" from ${tables[kind]} where id = ${id}`,
  );
  check(row, old && !old.isGone ? old.version : 0);
  return (changed[row] = (old?.version ?? 0) + 1);
}

async function remove(db: Db, { type, id }: { type: "client.delete" | "enquiry.delete" | "paper.delete"; id: string }, check: Check, changed: Versions) {
  const kind = type.split(".")[0] as keyof typeof tables;
  const version = await next(db, kind, id, check, changed);
  if (kind === "paper") {
    const paper = await db.first<Pick<Paper, "kind" | "status">>(sql`select kind, status from papers where id = ${id}`);
    if (paper?.kind === "invoice" && paper.status !== "draft")
      throw conflict("An invoice that was sent cannot be deleted, so that no number is missing. Cancel it instead.", "invoice_sent");
  }
  await db.run(sql`update ${tables[kind]} set deleted_at = now(), version = ${version} where id = ${id}`);
  changed[`${kind}/${id}`] = 0;
}

async function saveClient(db: Db, client: Omit<Client, "createdAt">, check: Check, changed: Versions) {
  const { id, name, company, email, phone, gstin, address, city, state, pincode, notes } = client;
  const version = await next(db, "client", id, check, changed);
  await db.run(sql`
    insert into clients (id, name, company, email, phone, gstin, address, city, state, pincode, notes, version)
    values (${id}, ${name}, ${company}, ${email}, ${phone}, ${gstin}, ${address}, ${city}, ${state}, ${pincode}, ${notes}, ${version})
    on conflict (id) do update set name = excluded.name, company = excluded.company, email = excluded.email, phone = excluded.phone,
      gstin = excluded.gstin, address = excluded.address, city = excluded.city, state = excluded.state, pincode = excluded.pincode,
      notes = excluded.notes, version = excluded.version, deleted_at = null`);
}

/** Somebody who was deleted is still in old papers and enquiries, which then belong to nobody */
const existing = (table: keyof typeof tables, id: string | undefined) => sql`(select id from ${tables[table]} where id = ${id ?? null})`;

async function saveLead(db: Db, lead: Omit<Lead, "createdAt">, check: Check, changed: Versions) {
  const { id, name, contact, records, clips, delivery, message, status, source, notes, clientId, followUp } = lead;
  const version = await next(db, "enquiry", id, check, changed);
  await db.run(sql`
    insert into leads (id, name, contact, records, clips, delivery, message, status, source, notes, client_id, follow_up, version)
    values (${id}, ${name}, ${contact}, ${records}, ${clips}, ${delivery}, ${message}, ${status}, ${source}, ${notes},
      ${existing("client", clientId)}, ${followUp ?? null}, ${version})
    on conflict (id) do update set name = excluded.name, contact = excluded.contact, records = excluded.records, clips = excluded.clips,
      delivery = excluded.delivery, message = excluded.message, status = excluded.status, source = excluded.source, notes = excluded.notes,
      client_id = excluded.client_id, follow_up = excluded.follow_up, version = excluded.version, deleted_at = null`);
}

async function savePaper(db: Db, paper: Omit<Paper, "createdAt" | "business">, check: Check, changed: Versions) {
  const { id, kind, number, client, date, until, items, discount, taxRate, status, payments, notes, terms, quoteId } = paper;
  const version = await next(db, "paper", id, check, changed);
  const old = await db.first<Pick<Paper, "kind" | "number" | "status"> & { business: Business | null }>(
    sql`select kind, number, status, business from papers where id = ${id} and deleted_at is null`,
  );
  if (old && old.kind !== kind) throw invalid("A quotation cannot become an invoice. Make a new invoice from it.");
  if (old && old.status !== "draft" && status === "draft") throw invalid("This paper was sent already, so it cannot be a draft again.");
  const twin = await db.first(sql`select 1 from papers where kind = ${kind} and lower(number) = lower(${number}) and id <> ${id} and deleted_at is null`);
  if (twin) throw conflict(`The number ${number} is taken. Open the paper and choose another one.`, "number_taken");

  const { details, version: detailsVersion } = await readBusiness(db);
  // It leaves the house with the details that this person has seen
  if (status !== "draft" && !old?.business) check("business", detailsVersion);
  // Our details stay as they were on the day it was sent, whatever the panel says
  const business = status === "draft" ? null : (old?.business ?? seal(details, `paper:${id}`));
  await db.run(sql`
    insert into papers (id, kind, number, status, client_id, client, date, until, discount_type, discount_value, tax_rate, notes, terms, business, quote_id, version)
    values (${id}, ${kind}, ${number}, ${status}, ${existing("client", client.id)}, ${JSON.stringify(client)}, ${date}, ${until}, ${discount.type},
      ${discount.value}, ${taxRate}, ${notes}, ${terms}, ${business && JSON.stringify(business)}, ${existing("paper", quoteId)}, ${version})
    on conflict (id) do update set number = excluded.number, status = excluded.status, client_id = excluded.client_id, client = excluded.client,
      date = excluded.date, until = excluded.until, discount_type = excluded.discount_type, discount_value = excluded.discount_value,
      tax_rate = excluded.tax_rate, notes = excluded.notes, terms = excluded.terms, business = excluded.business, quote_id = excluded.quote_id,
      version = excluded.version, deleted_at = null`);
  await db.run(sql`delete from paper_items where paper_id = ${id}`);
  await db.run(sql`
    insert into paper_items (paper_id, id, position, description, detail, quantity, rate)
    select ${id}, * from json_to_recordset(${JSON.stringify(items.map((item, position) => ({ ...item, position })))})
      as item (id text, position integer, description text, detail text, quantity numeric, rate numeric)`);
  await db.run(sql`delete from payments where paper_id = ${id}`);
  await db.run(sql`
    insert into payments (paper_id, id, date, amount, method, reference)
    select ${id}, * from json_to_recordset(${JSON.stringify(payments)}) as payment (id text, date date, amount numeric, method text, reference text)`);

  // A number that was used is not proposed again. That is no new version, so it collides with nobody who writes in the settings.
  if (number === old?.number) return;
  const counted = counterAfter(paper, details);
  if (!isSame(counted, details)) await db.run(sql`update business set details = ${JSON.stringify(seal(counted, "business"))}`);
}

async function saveBusiness(db: Db, fields: Partial<Business>, check: Check, changed: Versions) {
  const { details, version } = await readBusiness(db);
  check("business", version);
  const row = await db.first<{ version: number }>(
    sql`update business set details = ${JSON.stringify(seal({ ...details, ...fields }, "business"))}, version = version + 1 returning version`,
  );
  changed.business = row!.version;
}
