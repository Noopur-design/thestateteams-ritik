import { z } from "zod";
import { audit } from "@/lib/server/audit";
import { confirmPassword } from "@/lib/server/auth/confirm";
import { secondStepEmail } from "@/lib/server/auth/emails";
import { typedPassword } from "@/lib/server/auth/passwords";
import { newRecoveryCodes, openTicket, typedCode } from "@/lib/server/auth/second-step";
import { sql } from "@/lib/server/db";
import { invalid } from "@/lib/server/errors";
import { afterwards, route } from "@/lib/server/http";
import { queue, runJobs } from "@/lib/server/jobs";
import { endSessionsOf } from "@/lib/server/sessions";

export const POST = route(
  {
    name: "auth.mfa.enable",
    about: "Switches the second step on, or moves it to another phone. Returns the recovery codes, which nobody can read again later",
    access: "session",
    limits: [{ by: "user", max: 20, per: 900 }],
    body: z.strictObject({ ticket: z.string().max(1000), code: typedCode, password: typedPassword }),
  },
  async ({ body: { ticket, code, password }, user, db, requestId }) => {
    const found = openTicket(user.id, ticket, code);
    if (!found) {
      const message =
        "This code is not right. If you loaded this page again after you scanned the picture, delete ClipBomber in the app and scan the picture once more.";
      throw invalid(message, { code: message });
    }
    await confirmPassword(db, user, password, requestId);
    const codes = await db.transaction(async (db) => {
      await db.run(sql`update users set mfa_secret = ${found.secret}, mfa_enabled_at = now(), mfa_last_step = ${found.step} where id = ${user.id}`);
      await endSessionsOf(db, user.id, user.sessionId);
      await audit(db, { area: "system", event: "auth.mfa_enabled", text: "Set up the second step of the login", user, requestId });
      await queue(db, "email", secondStepEmail(user, true));
      return newRecoveryCodes(db, user.id);
    });
    afterwards(runJobs);
    return { codes };
  },
);
