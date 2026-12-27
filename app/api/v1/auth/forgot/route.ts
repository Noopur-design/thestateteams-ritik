import { audit } from "@/lib/server/audit";
import { canSendLinks, makeLink } from "@/lib/server/auth/links";
import { personEmail } from "@/lib/server/auth/people";
import { sql } from "@/lib/server/db";
import { afterwards, route } from "@/lib/server/http";
import { runJobs } from "@/lib/server/jobs";
import { count } from "@/lib/server/limits";
import { z } from "zod";

export const POST = route(
  {
    name: "auth.forgot",
    about: "Sends a link for a new password. The answer is the same whether or not there is such an account",
    access: "public",
    limits: [{ by: "ip", max: 10, per: 3600 }],
    body: z.strictObject({ email: personEmail }),
  },
  async ({ body: { email }, db, requestId }) => {
    const canSend = canSendLinks();
    // After the answer, so that the time it takes says nothing about the account
    if (canSend)
      afterwards(async () => {
        const { isOver } = await count(db, "auth.forgot", email, { max: 3, per: 3600 });
        const user = await db.first<{ id: string; name: string; email: string }>(
          sql`select id, name, email from users where email = ${email} and is_active and deleted_at is null`,
        );
        if (isOver || !user) return;
        await db.transaction(async (db) => {
          await makeLink(db, user, "reset");
          await audit(db, { area: "system", event: "auth.forgot", text: "Asked for a new password", user, requestId });
        });
        await runJobs();
      });
    return { canSend };
  },
);
