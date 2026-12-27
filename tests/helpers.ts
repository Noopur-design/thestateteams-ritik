import { randomUUID } from "node:crypto";
import type { Role } from "@/lib/admin/types";
import { closeDb, db, sql } from "@/lib/server/db";
import { startSession } from "@/lib/server/sessions";

export { closeDb, db, sql };

type Handler = (request: Request, segment?: { params: Promise<Record<string, string>> }) => Promise<Response>;
type Call = {
  method?: string;
  path?: string;
  body?: unknown;
  cookie?: string;
  params?: Record<string, string>;
  headers?: Record<string, string>;
  /** Every call comes from another address, so that limits do not get in the way. Give one to test them. */
  ip?: string;
};
let calls = 0;

/** Calls a route like a browser on our own site would, without a server in between */
export async function call(handler: Handler, { method = "GET", path = "/api/v1/test", body, cookie, params, headers, ip }: Call = {}) {
  const response = await handler(
    new Request(`https://clipbomber.test${path}`, {
      method,
      body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
      headers: {
        host: "clipbomber.test",
        "x-forwarded-for": ip ?? `10.0.${(++calls >> 8) & 255}.${calls & 255}`,
        ...(method !== "GET" && { origin: "https://clipbomber.test", "sec-fetch-site": "same-origin", "idempotency-key": randomUUID() }),
        ...(body !== undefined && { "content-type": "application/json" }),
        ...(cookie && { cookie }),
        ...headers,
      },
    }),
    { params: Promise.resolve(params ?? {}) },
  );
  const text = await response.text();
  const answer = text ? JSON.parse(text) : {};
  return { status: response.status, headers: response.headers, data: answer.data, meta: answer.meta, error: answer.error };
}

/** An account with a session, ready to be used. Owners have their second step, unless it says otherwise. */
export async function login(role: Role, { hasMfa = role === "owner", isActive = true } = {}) {
  const email = `${role}-${randomUUID()}@example.com`;
  const row = await db.first<{ id: string }>(sql`
    insert into users (email, name, role, is_active, mfa_enabled_at) values (${email}, ${`Test ${role}`}, ${role}, ${isActive}, ${hasMfa ? new Date() : null}) returning id`);
  const { cookie, id: sessionId } = await startSession(db, row!.id, "active", {});
  return { id: row!.id, email, sessionId, cookie: cookie.split(";")[0] };
}
