import { z } from "zod";
import { audit } from "@/lib/server/audit";
import { confirmPassword } from "@/lib/server/auth/confirm";
import { passwordEmail } from "@/lib/server/auth/emails";
import { endLinks } from "@/lib/server/auth/links";
import { checkNewPassword, hashPassword, newPassword, typedPassword } from "@/lib/server/auth/passwords";
import { sql } from "@/lib/server/db";
import { invalid } from "@/lib/server/errors";
import { afterwards, route } from "@/lib/server/http";
import { queue, runJobs } from "@/lib/server/jobs";
import { endSessionsOf } from "@/lib/server/sessions";

export const POST = route(
  {
    name: "auth.password",
    about: "Changes the own password and logs out all other devices",
    access: "session",
    limits: [{ by: "user", max: 20, per: 900 }],
    body: z.strictObject({ password: typedPassword, next: newPassword }),
  },
  async ({ body: { password, next }, user, db, requestId }) => {
    await confirmPassword(db, user, password, requestId);
    if (next === password) {
      const message = "This is the password you have now. Please choose another one.";
      throw invalid(message, { next: message });
    }
    await checkNewPassword(next, user, "next");
    const hash = await hashPassword(next);
    await db.transaction(async (db) => {
      await db.run(sql`update users set password_hash = ${hash}, password_changed_at = now() where id = ${user.id}`);
      await endSessionsOf(db, user.id, user.sessionId);
      await endLinks(db, user.id);
      await audit(db, { area: "system", event: "auth.password_changed", text: "Changed the own password", user, requestId });
      await queue(db, "email", passwordEmail(user));
    });
    afterwards(runJobs);
    return { isChanged: true };
  },
);
