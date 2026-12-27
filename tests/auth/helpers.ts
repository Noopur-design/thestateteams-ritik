import { randomUUID } from "node:crypto";
import { Secret, TOTP } from "otpauth";
import { vi } from "vitest";
import type { Role } from "@/lib/admin/types";
import { POST as enable } from "@/app/api/v1/auth/mfa/enable/route";
import { POST as setup } from "@/app/api/v1/auth/mfa/setup/route";
import { decrypt } from "@/lib/server/crypto";
import { hashPassword } from "@/lib/server/auth/passwords";
import { call, db, login, sql } from "../helpers";

export const PASSWORD = "seven brown kettles 41";

/** No test talks to the internet. By default the list of stolen passwords answers with padding only. */
export const stubFetch = (answer: (url: string) => Response | Promise<Response> = () => new Response("0018A45C4D1DEF81644B54AB7F969B88D65:0\r\n")) => {
  const fake = vi.fn((url: string | URL | Request) => Promise.resolve(answer(String(url))));
  vi.stubGlobal("fetch", fake);
  return fake;
};

/** An account that can log in with PASSWORD */
export async function person(role: Role = "editor", options?: Parameters<typeof login>[1]) {
  const account = await login(role, options);
  await db.run(sql`update users set password_hash = ${await hashPassword(PASSWORD)} where id = ${account.id}`);
  return account;
}

/** The cookies of an answer, ready to be sent back */
export const cookiesOf = ({ headers }: { headers: Headers }) =>
  headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");

/** What the app on the phone shows. `later` in steps of 30 seconds, because each code works once. */
export const codeOf = (secret: string, later = 0) => TOTP.generate({ secret: Secret.fromBase32(secret), timestamp: Date.now() + later * 30_000 });

/** Sets up the second step like the panel does */
export async function withSecondStep(cookie: string) {
  const { data } = await call(setup, { method: "POST", cookie });
  const answer = await call(enable, { method: "POST", cookie, body: { ticket: data.ticket, code: codeOf(data.secret), password: PASSWORD } });
  return { secret: data.secret as string, codes: answer.data.codes as string[] };
}

/** The emails that wait in the queue for somebody */
export async function emailsTo(email: string) {
  const jobs = await db.rows<{ payload: { data?: string } }>(sql`select payload from jobs where kind = 'email' and status = 'waiting' order by created_at`);
  return jobs.map(({ payload }) => JSON.parse(decrypt(payload.data!, "job")) as { to: string; subject: string; text: string }).filter(({ to }) => to === email);
}
export const events = async (event: string) =>
  db.rows<{ text: string; details: Record<string, unknown> | null; author: string }>(
    sql`select text, details, author from audit_log where event = ${event} order by id`,
  );
export const newEmail = () => `person-${randomUUID()}@example.com`;
