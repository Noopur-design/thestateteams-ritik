import { z } from "zod";
import { audit } from "@/lib/server/audit";
import { endLinks } from "@/lib/server/auth/links";
import { lockOwners, needAnotherOwner, personId, personName, personOf, personRole } from "@/lib/server/auth/people";
import { removeSecondStep } from "@/lib/server/auth/second-step";
import { sql } from "@/lib/server/db";
import { conflict } from "@/lib/server/errors";
import { route } from "@/lib/server/http";
import { endSessionsOf } from "@/lib/server/sessions";

const notYourself = () => conflict("You cannot switch off or remove your own account. Another owner can do that.", "own_account");

export const PATCH = route(
  {
    name: "users.change",
    about: "Changes the name or the role of a person, or switches the account on or off",
    access: { area: "system", write: true },
    params: personId,
    body: z
      .strictObject({ name: personName.optional(), role: personRole.optional(), isActive: z.boolean().optional() })
      .refine((body) => Object.keys(body).length, "Nothing was changed."),
  },
  async ({ params: { id }, body, user, db, requestId }) =>
    db.transaction(async (db) => {
      const owners = await lockOwners(db, user);
      const before = await personOf(db, id);
      const { name, role, isActive } = { ...before, ...body };
      if (id === user.id && !isActive) throw notYourself();
      if (role !== "owner" || !isActive) needAnotherOwner(owners, id, user);
      await db.run(sql`update users set name = ${name}, role = ${role}, is_active = ${isActive} where id = ${id}`);

      const hasNewRole = role !== before.role;
      // They log in again and find the panel of their new role, or nothing
      if (hasNewRole || !isActive) await endSessionsOf(db, id, id === user.id ? user.sessionId : undefined);
      if (!isActive) await endLinks(db, id);
      const notes = [
        name !== before.name && "the name",
        hasNewRole && `the role to ${role}`,
        isActive !== before.isActive && (isActive ? "the account to on" : "the account to off"),
      ].filter(Boolean);
      if (notes.length)
        await audit(db, {
          area: "system",
          event: "users.changed",
          text: `Changed ${before.name} in the team: ${notes.join(", ")}`,
          user,
          requestId,
          details: { person: id, role, isActive },
        });
      return personOf(db, id);
    }),
);

export const DELETE = route(
  { name: "users.remove", about: "Removes a person from the team and logs them out everywhere", access: { area: "system", write: true }, params: personId },
  async ({ params: { id }, user, db, requestId }) =>
    db.transaction(async (db) => {
      const owners = await lockOwners(db, user);
      const { name } = await personOf(db, id);
      if (id === user.id) throw notYourself();
      needAnotherOwner(owners, id, user);
      await endSessionsOf(db, id);
      await endLinks(db, id);
      await removeSecondStep(db, id);
      // The row stays for the history, without anything that opens an account or reaches the person
      await db.run(sql`
        update users set deleted_at = now(), is_active = false, password_hash = null, email = ${`${id}@removed.invalid`} where id = ${id}`);
      await audit(db, { area: "system", event: "users.removed", text: `Removed ${name} from the team`, user, requestId, details: { person: id } });
      return { id };
    }),
);
