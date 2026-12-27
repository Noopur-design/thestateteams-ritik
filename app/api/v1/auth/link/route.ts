import { z } from "zod";
import { audit } from "@/lib/server/audit";
import { passwordEmail } from "@/lib/server/auth/emails";
import { endLinks, linkToken, readLink, spendLink } from "@/lib/server/auth/links";
import { askForCode, logIn } from "@/lib/server/auth/login";
import { checkNewPassword, hashPassword, newPassword } from "@/lib/server/auth/passwords";
import { sql } from "@/lib/server/db";
import { afterwards, reply, route } from "@/lib/server/http";
import { queue, runJobs } from "@/lib/server/jobs";
import { endSessionsOf } from "@/lib/server/sessions";

export const POST = route(
  {
    name: "auth.link",
    about: "Accepts an invitation, or sets a new password, with the token of a link. Works once",
    access: "public",
    limits: [{ by: "ip", max: 30, per: 900 }],
    body: z.strictObject({ token: linkToken, password: newPassword }),
  },
  async ({ body: { token, password }, db, request, ip, requestId }) => {
    const person = await readLink(db, token);
    await checkNewPassword(password, person);
    const hash = await hashPassword(password);
    const isInvite = person.purpose === "invite";
    const headers = await db.transaction(async (db) => {
      await spendLink(db, token);
      await db.run(sql`update users set password_hash = ${hash}, password_changed_at = now() where id = ${person.id}`);
      await endLinks(db, person.id);
      await endSessionsOf(db, person.id);
      await audit(db, {
        area: "system",
        event: isInvite ? "auth.invite_accepted" : "auth.password_reset",
        text: isInvite ? "Accepted the invitation" : "Chose a new password with a link",
        user: person,
        requestId,
      });
      if (!isInvite) await queue(db, "email", passwordEmail(person));
      const from = { request, ip, requestId };
      // Whoever has the link has the mailbox, which is still only one step
      return person.hasMfa ? askForCode(db, from, person) : logIn(db, from, person, { isFirst: true });
    });
    afterwards(runJobs);
    return reply({ state: person.hasMfa ? "pending" : "active" }, { headers });
  },
);
