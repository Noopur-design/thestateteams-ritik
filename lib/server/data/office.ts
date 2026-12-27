import "server-only";
import { firstBusiness } from "@/lib/admin/first-workspace";
import type { Business, Client, Lead, Paper } from "@/lib/admin/types";
import { decrypt, encrypt } from "@/lib/server/crypto";
import { sql, type Db, type Sql } from "@/lib/server/db";

/** A row as the panel gets it. The version comes back with every change, so that nobody writes over the work of somebody else. */
export type Versioned<T> = T & { version: number };
export type Page = { limit: number; after?: { createdAt: string; id: string } };

/** Fields that are empty are left out, like in the panel */
const tidy = <T extends object>(row: T) => Object.fromEntries(Object.entries(row).filter(([, value]) => value !== null)) as T;
/** The newest first. One row more than asked for says that there is another page. */
const newest = ({ limit, after }: Page, where: Sql) => sql`
  where ${where} ${after ? sql`and (created_at < ${after.createdAt} or (created_at = ${after.createdAt} and id > ${after.id}))` : sql``}
  order by created_at desc, id limit ${limit + 1}`;
const exists = sql`deleted_at is null`;

export const listClients = (db: Db, page: Page) =>
  db.rows<Versioned<Client>>(sql`
    select id, name, company, email, phone, gstin, address, city, state, pincode, notes, version, created_at as "createdAt"
    from clients ${newest(page, exists)}`);

export const listLeads = async (db: Db, page: Page) =>
  (
    await db.rows<Versioned<Lead>>(sql`
      select id, name, contact, records, clips, delivery, message, status, source, notes, client_id as "clientId", follow_up as "followUp",
        version, created_at as "createdAt"
      from leads ${newest(page, exists)}`)
  ).map(tidy);

/** Encrypted in the database, because they are worth more to a thief than the rest */
const SECRETS = ["accountNumber", "pan"] as const;
/** `place` is where the details are kept, so that a value cannot be moved to another row */
const change = (details: Business, place: string, work: (text: string, context: string) => string): Business => ({
  ...details,
  ...Object.fromEntries(SECRETS.map((field) => [field, details[field] && work(details[field], `${place}:${field}`)])),
});
export const seal = (details: Business, place: string) => change(details, place, encrypt);
export const unseal = (details: Business, place: string) => change(details, place, decrypt);

/** Our own details. A new database starts with the first ones. */
export async function readBusiness(db: Db): Promise<{ details: Business; version: number }> {
  const read = () => db.first<{ details: Business; version: number }>(sql`select details, version from business`);
  let row = await read();
  if (!row) {
    await db.run(sql`insert into business (details) values (${JSON.stringify(seal(firstBusiness(), "business"))}) on conflict do nothing`);
    row = await read();
  }
  return { details: unseal(row!.details, "business"), version: row!.version };
}

export async function listPapers(db: Db, page: Page): Promise<Versioned<Paper>[]> {
  const rows = await db.rows<Versioned<Paper>>(sql`
    select id, kind, number, client, date, until, json_build_object('type', discount_type, 'value', discount_value) as discount,
      tax_rate as "taxRate", status, notes, terms, business, quote_id as "quoteId", version, created_at as "createdAt",
      (select coalesce(json_agg(json_build_object('id', id, 'description', description, 'detail', detail, 'quantity', quantity, 'rate', rate)
        order by position), '[]') from paper_items where paper_id = papers.id) as items,
      (select coalesce(json_agg(json_build_object('id', id, 'date', date, 'amount', amount, 'method', method, 'reference', reference)
        order by date, id), '[]') from payments where paper_id = papers.id) as payments
    from papers ${newest(page, exists)}`);
  return rows.map((row) => tidy({ ...row, business: row.business && unseal(row.business, `paper:${row.id}`) }));
}
