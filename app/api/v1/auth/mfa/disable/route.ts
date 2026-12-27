import { z } from "zod";
import { audit } from "@/lib/server/audit";
import { confirmCode, confirmPassword } from "@/lib/server/auth/confirm";
import { secondStepEmail } from "@/lib/server/auth/emails";
import { typedPassword } from "@/lib/server/auth/passwords";
import { removeSecondStep, typedCode } from "@/lib/server/auth/second-step";
import { forbidden } from "@/lib/server/errors";
import { afterwards, route } from "@/lib/server/http";
import { queue, runJobs } from "@/lib/server/jobs";

export const POST = route(
  {
    name: "auth.mfa.disable",
    about: "Switches the own second step off. Not possible for owners",
    access: "session",
    body: z.strictObject({ code: typedCode, password: typedPassword }),
  },
  async ({ body, user, db, requestId }) => {
    if (user.role === "owner") throw forbidden("Owners always need the second step.", "owner_needs_mfa");
    if (!user.hasMfa) return { isOn: false };
    await confirmPassword(db, user, body.password, requestId);
    await confirmCode(db, user, body.code, requestId);
    await db.transaction(async (db) => {
      await removeSecondStep(db, user.id);
      await audit(db, { area: "system", event: "auth.mfa_disabled", text: "Switched off the second step of the login", user, requestId });
      await queue(db, "email", secondStepEmail(user, false));
    });
    afterwards(runJobs);
    return { isOn: false };
  },
);
