import "server-only";
import { z } from "zod";
import { site } from "@/content/site";
import { hashToken, newToken } from "../crypto";
import { sql, type Db } from "../db";
import { canSendEmail } from "../email";
import { ApiError } from "../errors";
import { queue } from "../jobs";
import { inviteEmail, resetEmail } from "./emails";

export type Purpose = "invite" | "reset";
/** Minutes */
const LASTS: Record<Purpose, number> = { invite: 7 * 24 * 60, reset: 60 };

/**
 * The address in an email never comes from the request: anybody can write another host into that, and would get the token.
 * Without a known address, links are copied from the panel instead.
 */
export const canSendLinks = () => canSendEmail() && !!site.url;

/** The token is behind the #, so browsers never send it to a server, and it shows up in no log */
const pathOf = (token: string) => `/admin/welcome#${token}`;

export const linkToken = z.string().min(1).max(100);

type Person = { id: string; name: string; email: string };
/** Makes a link that works once. It goes out by email. Without an email service the path is returned, so that an owner can copy it. */
export async function makeLink(db: Db, person: Person, purpose: Purpose, from?: string): Promise<{ path?: string; expiresAt: string }> {
  const token = newToken();
  const row = await db.first<{ expires_at: string }>(sql`
    insert into user_tokens (token_hash, user_id, purpose, expires_at)
    values (${hashToken(token)}, ${person.id}, ${purpose}, now() + make_interval(mins => ${LASTS[purpose]})) returning expires_at`);
  const expiresAt = row!.expires_at;
  if (!canSendLinks()) return { path: pathOf(token), expiresAt };
  const link = `${site.url}${pathOf(token)}`;
  await queue(db, "email", purpose === "invite" ? inviteEmail(person, link, from) : resetEmail(person, link));
  return { expiresAt };
}

export const deadLink = () =>
  new ApiError(410, "link_expired", "This link was used already, or it is too old. Please ask the owner of the panel for a new one.");

type Invited = Person & { purpose: Purpose; hasMfa: boolean };
const works = sql`t.used_at is null and t.expires_at > now() and u.is_active and u.deleted_at is null`;
/** Whom a link is for */
export async function readLink(db: Db, token: string) {
  const found = await db.first<Invited>(sql`
    select u.id, u.name, u.email, u.mfa_enabled_at is not null as "hasMfa", t.purpose
    from user_tokens t join users u on u.id = t.user_id where t.token_hash = ${hashToken(token)} and ${works}`);
  if (!found) throw deadLink();
  return found;
}
/** Uses the link up. Of two requests at the same moment, one gets it. */
export async function spendLink(db: Db, token: string) {
  const isSpent = await db.run(sql`
    update user_tokens t set used_at = now() from users u where u.id = t.user_id and t.token_hash = ${hashToken(token)} and ${works}`);
  if (!isSpent) throw deadLink();
}
/** Links that were sent before must not work any more */
export const endLinks = (db: Db, userId: string) => db.run(sql`delete from user_tokens where user_id = ${userId} and used_at is null`);
