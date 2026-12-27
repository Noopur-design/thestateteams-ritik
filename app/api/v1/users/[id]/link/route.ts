import { audit } from "@/lib/server/audit";
import { endLinks, makeLink } from "@/lib/server/auth/links";
import { personId, personOf } from "@/lib/server/auth/people";
import { conflict } from "@/lib/server/errors";
import { afterwards, reply, route } from "@/lib/server/http";
import { runJobs } from "@/lib/server/jobs";

export const POST = route(
  {
    name: "users.link",
    about: "A new link for a person: the invitation again, or for a new password. Older links end",
    access: { area: "system", write: true },
    limits: [{ by: "user", max: 30, per: 3600 }],
    isOnce: true,
    params: personId,
  },
  async ({ params, user, db, requestId }) => {
    const person = await personOf(db, params.id);
    if (!person.isActive) throw conflict("This account is switched off. Switch it on first.", "inactive");
    await endLinks(db, person.id);
    const purpose = person.hasPassword ? "reset" : "invite";
    const link = await makeLink(db, person, purpose, user.name);
    const text = `Made a link for ${person.name} to ${person.hasPassword ? "choose a new password" : "join the team"}`;
    await audit(db, { area: "system", event: "users.link", text, user, requestId, details: { person: person.id, purpose } });
    afterwards(runJobs);
    return reply({ person, link }, { status: 201 });
  },
);
