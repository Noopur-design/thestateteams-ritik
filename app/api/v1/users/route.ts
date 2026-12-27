import { z } from "zod";
import { audit } from "@/lib/server/audit";
import { endLinks, makeLink } from "@/lib/server/auth/links";
import { personColumns, personEmail, personName, personOf, personRole, type Person } from "@/lib/server/auth/people";
import { sql } from "@/lib/server/db";
import { conflict } from "@/lib/server/errors";
import { afterwards, asPage, pageQuery, readCursor, reply, route } from "@/lib/server/http";
import { runJobs } from "@/lib/server/jobs";

export const GET = route(
  { name: "users.list", about: "The team, newest first", access: { area: "system" }, query: pageQuery },
  async ({ query: { limit, cursor }, db }) => {
    const after = readCursor(cursor);
    return asPage(
      await db.rows<Person>(sql`
        select ${personColumns} from users u
        where u.deleted_at is null ${after ? sql`and (u.created_at, u.id) < (${after.createdAt}, ${after.id})` : sql``}
        order by u.created_at desc, u.id desc limit ${limit + 1}`),
      limit,
    );
  },
);

export const POST = route(
  {
    name: "users.invite",
    about: "Adds a person to the team. The invitation goes out by email, or comes back as a path to copy",
    access: { area: "system", write: true },
    limits: [{ by: "user", max: 30, per: 3600 }],
    isOnce: true,
    body: z.strictObject({ name: personName, email: personEmail, role: personRole }),
  },
  async ({ body: { name, email, role }, user, db, requestId }) => {
    const row = await db.first<{ id: string }>(sql`
      insert into users (name, email, role) values (${name}, ${email}, ${role}) on conflict (email) where deleted_at is null do nothing returning id`);
    if (!row) throw conflict("Somebody in the team already has this email address.", "email_taken");
    const person = await personOf(db, row.id);
    await endLinks(db, person.id);
    const link = await makeLink(db, person, "invite", user.name);
    await audit(db, { area: "system", event: "users.invited", text: `Added ${name} to the team`, user, requestId, details: { person: person.id, role } });
    afterwards(runJobs);
    return reply({ person, link }, { status: 201 });
  },
);
