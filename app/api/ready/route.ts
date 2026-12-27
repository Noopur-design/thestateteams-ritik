import { db, sql } from "@/lib/server/db";
import { isLive } from "@/lib/server/env";
import { log } from "@/lib/server/log";

export const dynamic = "force-dynamic";

/** Whether the site can do its work: the database answers and has its tables. Without a database there is only the demo, which needs nothing. */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  if (!isLive()) return Response.json({ data: { status: "ok", database: "none" } }, { headers });
  try {
    await db.first(sql`select 1 from site_parts limit 1`);
    return Response.json({ data: { status: "ok", database: "ok" } }, { headers });
  } catch (error) {
    log.error("The database is not ready", { error });
    return Response.json({ error: { code: "not_ready", message: "The database does not answer." } }, { status: 503, headers });
  }
}
