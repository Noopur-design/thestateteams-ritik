import { z } from "zod";
import { audit } from "@/lib/server/audit";
import { logIn } from "@/lib/server/auth/login";
import { checkNewPassword, hashPassword, newPassword } from "@/lib/server/auth/passwords";
import { hasAccounts, SETUP_CODE_LENGTH } from "@/lib/server/auth/first-owner";
import { personEmail, personName } from "@/lib/server/auth/people";
import { isSame } from "@/lib/server/crypto";
import { sql } from "@/lib/server/db";
import { env } from "@/lib/server/env";
import { conflict, invalid, unavailable } from "@/lib/server/errors";
import { reply, route } from "@/lib/server/http";
import { limit } from "@/lib/server/limits";

/** Any number that nobody else uses */
const LOCK = 727_301_945;
const alreadyDone = () => conflict("The first account exists already. Load this page again to log in.", "already_set_up");

export const POST = route(
  {
    name: "auth.setup",
    about: "Makes the first owner. Works once, with the code from the setting SETUP_CODE",
    access: "public",
    limits: [{ by: "ip", max: 10, per: 900 }],
    body: z.strictObject({
      code: z.string().trim().min(1, "Please type the setup code.").max(200),
      name: personName,
      email: personEmail,
      password: newPassword,
    }),
  },
  async ({ body: { code, name, email, password }, db, request, ip, requestId }) => {
    if (await hasAccounts()) throw alreadyDone();
    if ((env.setupCode?.length ?? 0) < SETUP_CODE_LENGTH) throw unavailable("The setting SETUP_CODE is missing or too short.", "not_configured");
    await limit(db, "auth.setup", "everybody", { max: 50, per: 3600 });
    if (!isSame(code, env.setupCode!)) {
      await audit(db, { area: "system", event: "auth.setup_failed", text: "Somebody typed a wrong setup code", requestId });
      const message = "This is not the setup code.";
      throw invalid(message, { code: message });
    }
    await checkNewPassword(password, { name, email });
    const hash = await hashPassword(password);
    const headers = await db.transaction(async (db) => {
      // Of two requests at the same moment, the second one waits here and then finds an account
      await db.run(sql`select pg_advisory_xact_lock(${LOCK})`);
      if (await hasAccounts(db)) throw alreadyDone();
      const row = await db.first<{ id: string }>(sql`
        insert into users (email, name, role, password_hash, password_changed_at) values (${email}, ${name}, 'owner', ${hash}, now()) returning id`);
      const owner = { id: row!.id, name, email };
      await audit(db, { area: "system", event: "auth.setup", text: "Made the first account", user: owner, requestId });
      return logIn(db, { request, ip, requestId }, owner, { isFirst: true });
    });
    return reply({ state: "active" }, { status: 201, headers });
  },
);
