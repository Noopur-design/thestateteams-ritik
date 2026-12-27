import "server-only";
import { audit } from "../audit";
import { sql, type Db } from "../db";
import { invalid } from "../errors";
import { forget, limit } from "../limits";
import type { User } from "../sessions";
import { isPassword } from "./passwords";
import { spendCode } from "./second-step";

/** Asks for the password again before something important, in case somebody else sits in front of an open panel */
export async function confirmPassword(db: Db, user: User, password: string, requestId: string) {
  await limit(db, "auth.confirm", user.id, { max: 8, per: 900 });
  const row = await db.first<{ password_hash: string | null }>(sql`select password_hash from users where id = ${user.id}`);
  if (await isPassword(password, row?.password_hash)) return void (await forget(db, "auth.confirm", user.id));
  await audit(db, { area: "system", event: "auth.confirm_failed", text: "Typed a wrong password to change the own account", user, requestId });
  const message = "This is not your current password.";
  throw invalid(message, { password: message });
}

/** A code has only six digits, so there are few tries, also over a whole day */
export async function confirmCode(db: Db, user: User, typed: string, requestId: string) {
  await limit(db, "auth.code", user.id, { max: 6, per: 900 }, "Too many wrong codes. Please wait 15 minutes and try again.");
  await limit(db, "auth.code.day", user.id, { max: 40, per: 86_400 }, "Too many wrong codes today. Please ask the owner of the panel for help.");
  const kind = await spendCode(db, user.id, typed);
  if (!kind) {
    await audit(db, { area: "system", event: "auth.code_failed", text: "Typed a wrong code at the second step of the login", user, requestId });
    const message = "This code is not right, or it was used already. Please wait for the next one.";
    throw invalid(message, { code: message });
  }
  await forget(db, "auth.code", user.id);
  await forget(db, "auth.code.day", user.id);
  if (kind === "recovery") await audit(db, { area: "system", event: "auth.recovery_code", text: "Used a recovery code", user, requestId });
}
