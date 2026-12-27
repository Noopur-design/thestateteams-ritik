import "server-only";
import { Secret, TOTP } from "otpauth";
import { create } from "qrcode";
import { z } from "zod";
import { decrypt, encrypt, hashToken } from "../crypto";
import { sql, type Db } from "../db";
import { badRequest } from "../errors";

const RECOVERY_CODES = 10;
/** Minutes to set up the app */
const SETUP_TIME = 30;

/** Six digits from the app, or a recovery code */
export const typedCode = z.string().trim().min(1, "Please type the code.").max(40, "This is too long.");

const place = (userId: string) => `mfa:${userId}`;
/** What people type has spaces, dashes or small letters in it */
const plain = (code: string) => code.replace(/[\s-]/g, "").toUpperCase();
const isAppCode = (code: string) => /^\d{6}$/.test(code);

/** The time step that a code of the app belongs to, or nothing. The clock of a phone may be 30 seconds off. */
function stepOf(code: string, secret: string) {
  const timestamp = Date.now();
  const delta = TOTP.validate({ token: code, secret: Secret.fromBase32(secret), timestamp, window: 1 });
  return delta === null ? undefined : TOTP.counter({ timestamp }) + delta;
}

/**
 * A new secret for the app, as a QR code and as text. Nothing is stored yet: the browser gets it a second time encrypted, as a
 * "ticket", and sends that back with the first code. So the old app keeps working until the new one does.
 */
export function newSecret({ id, email }: { id: string; email: string }) {
  const totp = new TOTP({ issuer: "ClipBomber", label: email, secret: new Secret() });
  const { modules } = create(totp.toString(), { errorCorrectionLevel: "M" });
  let path = "";
  for (let y = 0; y < modules.size; y++) for (let x = 0; x < modules.size; x++) if (modules.get(y, x)) path += `M${x} ${y}h1v1h-1z`;
  const secret = totp.secret.base32;
  const ticket = encrypt(JSON.stringify({ secret, until: Date.now() + SETUP_TIME * 60_000 }), `${place(id)}:new`);
  return { secret, link: totp.toString(), qr: { size: modules.size, path }, ticket };
}
/** Checks the first code from the app. Returns what the database keeps. */
export function openTicket(userId: string, ticket: string, typed: string) {
  const code = plain(typed);
  let found: { secret: string; until: number };
  try {
    found = JSON.parse(decrypt(ticket, `${place(userId)}:new`));
  } catch {
    throw badRequest("Please start the setup again.", "setup_expired");
  }
  if (found.until < Date.now()) throw badRequest("That took too long. Please start the setup again.", "setup_expired");
  const step = isAppCode(code) ? stepOf(code, found.secret) : undefined;
  return step === undefined ? undefined : { secret: encrypt(found.secret, place(userId)), step };
}

/** 80 random bits each, so a plain SHA-256 is enough for the database */
export async function newRecoveryCodes(db: Db, userId: string) {
  const codes = Array.from({ length: RECOVERY_CODES }, () => new Secret({ size: 10 }).base32);
  await db.run(sql`delete from recovery_codes where user_id = ${userId}`);
  for (const code of codes) await db.run(sql`insert into recovery_codes (user_id, code_hash) values (${userId}, ${hashToken(code)})`);
  return codes.map((code) => code.toLowerCase().match(/.{4}/g)!.join("-"));
}

/** Uses up a code from the app or a recovery code. Each one works once, also when two requests bring it at the same moment. */
export async function spendCode(db: Db, userId: string, typed: string): Promise<"app" | "recovery" | undefined> {
  const code = plain(typed);
  if (!isAppCode(code))
    return (await db.run(sql`update recovery_codes set used_at = now() where user_id = ${userId} and code_hash = ${hashToken(code)} and used_at is null`))
      ? "recovery"
      : undefined;
  const user = await db.first<{ mfa_secret: string | null }>(sql`select mfa_secret from users where id = ${userId} and mfa_enabled_at is not null`);
  const step = user?.mfa_secret ? stepOf(code, decrypt(user.mfa_secret, place(userId))) : undefined;
  if (step === undefined) return undefined;
  return (await db.run(sql`update users set mfa_last_step = ${step} where id = ${userId} and mfa_last_step < ${step}`)) ? "app" : undefined;
}

/** After this the password alone is enough, except for owners, who have to set it up again */
export async function removeSecondStep(db: Db, userId: string) {
  await db.run(sql`update users set mfa_secret = null, mfa_enabled_at = null where id = ${userId}`);
  await db.run(sql`delete from recovery_codes where user_id = ${userId}`);
}
