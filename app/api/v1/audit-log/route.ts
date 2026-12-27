import { canOpen } from "@/lib/admin/policy";
import type { Area } from "@/lib/admin/types";
import { READS } from "@/lib/server/data/lists";
import { sql } from "@/lib/server/db";
import { asPage, pageQuery, readCursor, route } from "@/lib/server/http";

const areas: Area[] = ["site", "office", "system"];

export const GET = route(
  {
    name: "audit.list",
    about: "Who changed what, the newest first, from the parts of the panel that the role may open",
    access: { area: areas },
    query: pageQuery,
    limits: READS,
  },
  async ({ db, user, query: { limit, cursor } }) => {
    const mine = areas.filter((area) => canOpen(user.role, area));
    const after = Number(readCursor(cursor)?.id);
    const rows = await db.rows<{ id: string; createdAt: string; author: string; text: string; area: Area }>(sql`
      select id::text, at as "createdAt", author, text, area from audit_log
      where area = any(${mine}::text[]) ${after ? sql`and id < ${after}` : sql``}
      order by id desc limit ${limit + 1}`);
    return asPage(rows, limit);
  },
);
