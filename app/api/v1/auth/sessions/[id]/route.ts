import { z } from "zod";
import { audit } from "@/lib/server/audit";
import { sql } from "@/lib/server/db";
import { notFound } from "@/lib/server/errors";
import { route } from "@/lib/server/http";

export const DELETE = route(
  { name: "auth.sessions.end", about: "Logs out one device of the own account", access: "session", params: z.strictObject({ id: z.uuid() }) },
  async ({ params, user, db, requestId }) => {
    const ended = await db.run(sql`delete from sessions where id = ${params.id} and user_id = ${user.id}`);
    if (!ended) throw notFound("This device is not logged in any more.");
    await audit(db, { area: "system", event: "auth.sessions_ended", text: "Logged out another device", user, requestId });
    return { ended };
  },
);
