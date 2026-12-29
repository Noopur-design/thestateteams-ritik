import "server-only";
import type { Role } from "@/lib/admin/types";
import { hashToken, newToken } from "./crypto";
import { sql, type Db } from "./db";

/** Days without a visit after which somebody has to log in again, and days after which everybody has to */
const IDLE = 7;
const LONGEST = 30;
/** Minutes to type the code of the second step */
const PENDING = 10;
export const COOKIE = "__Host-clipbomber";

export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
  /** Whether the second step is set up */
  hasMfa: boolean;
  sessionId: string;
  /** pending: the password was right, the code of the second step is still missing */
  state: "pending" | "active";
};

export function readCookie(request: Request) {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [name, ...value] = part.trim().split("=");
    if (name === COOKIE) return value.join("=");
  }
  return undefined;
}
/** Only our own server can read it (HttpOnly), only over HTTPS (Secure), and other sites cannot make a browser send it (Strict) */
export const cookieFor = (token: string, state: User["state"]) =>
  `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${state === "pending" ? PENDING * 60 : LONGEST * 86_400}`;
export const noCookie = `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

type Device = { ip?: string; userAgent?: string };
/** Every login gets a new session, and the old one of this browser ends. Returns the cookie. */
export async function startSession(db: Db, userId: string, state: User["state"], { ip, userAgent }: Device, old?: string) {
  const token = newToken();
  if (old) await db.run(sql`delete from sessions where token_hash = ${hashToken(old)}`);
  const row = await db.first<{ id: string }>(sql`
    insert into sessions (token_hash, user_id, state, ip, user_agent, expires_at)
    values (${hashToken(token)}, ${userId}, ${state}, ${ip ?? null}, ${userAgent?.slice(0, 300) ?? null},
      now() + make_interval(mins => ${state === "pending" ? PENDING : IDLE * 1440}))
    returning id`);
  return { id: row!.id, cookie: cookieFor(token, state) };
}

/** Who is asking. Role and account are read each time, so a change holds from the next request on. */
export async function userOf(db: Db, request: Request): Promise<User | undefined> {
  const token = readCookie(request);
  if (!token) return undefined;
  const row = await db.first<User & { isOld: boolean }>(sql`
    select u.id, u.email, u.name, u.role, u.mfa_enabled_at is not null as "hasMfa", s.id as "sessionId", s.state,
      s.last_seen_at < now() - interval '5 minutes' as "isOld"
    from sessions s join users u on u.id = s.user_id
    where s.token_hash = ${hashToken(token)} and s.expires_at > now() and u.is_active and u.deleted_at is null`);
  if (!row) return undefined;
  const { isOld, ...user } = row;
  if (isOld && user.state === "active")
    await db.run(sql`
      update sessions set last_seen_at = now(),
        expires_at = least(created_at + make_interval(days => ${LONGEST}), now() + make_interval(days => ${IDLE}))
      where id = ${user.sessionId}`);
  return user;
}

export const endSession = (db: Db, id: string) => db.run(sql`delete from sessions where id = ${id}`);
/** After a new password, or when somebody loses their account. `except` stays logged in. */
export const endSessionsOf = (db: Db, userId: string, except?: string) =>
  db.run(sql`delete from sessions where user_id = ${userId} and id is distinct from ${except ?? null}`);
