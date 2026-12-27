import "server-only";
import type { Area } from "@/lib/admin/types";
import { sql, type Db } from "./db";

type Entry = {
  area: Area;
  /** For machines, e.g. "auth.login_failed" */
  event: string;
  /** For people, e.g. "Changed the prices" */
  text: string;
  user?: { id: string; name: string } | null;
  requestId?: string;
  details?: Record<string, unknown>;
};

/** Writes down who did what. The database refuses to change or delete these lines. */
export const audit = (db: Db, { area, event, text, user, requestId, details }: Entry) =>
  db.run(sql`
    insert into audit_log (user_id, author, area, event, text, request_id, details)
    values (${user?.id ?? null}, ${user?.name ?? "Website"}, ${area}, ${event}, ${text.slice(0, 500)}, ${requestId ?? null}, ${details ? JSON.stringify(details) : null})`);
