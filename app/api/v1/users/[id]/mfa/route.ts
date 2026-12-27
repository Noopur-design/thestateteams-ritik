import { audit } from "@/lib/server/audit";
import { secondStepEmail } from "@/lib/server/auth/emails";
import { personId, personOf } from "@/lib/server/auth/people";
import { removeSecondStep } from "@/lib/server/auth/second-step";
import { conflict } from "@/lib/server/errors";
import { afterwards, route } from "@/lib/server/http";
import { queue, runJobs } from "@/lib/server/jobs";
import { endSessionsOf } from "@/lib/server/sessions";

export const DELETE = route(
  {
    name: "users.mfa.remove",
    about: "For somebody who lost the phone and the recovery codes: switches their second step off and logs them out",
    access: { area: "system", write: true },
    params: personId,
  },
  async ({ params, user, db, requestId }) => {
    if (params.id === user.id) throw conflict("Move your own second step to another phone on your account page.", "own_account");
    const person = await db.transaction(async (db) => {
      const person = await personOf(db, params.id);
      await removeSecondStep(db, person.id);
      await endSessionsOf(db, person.id);
      const text = `Switched off the second step of ${person.name}`;
      await audit(db, { area: "system", event: "users.mfa_removed", text, user, requestId, details: { person: person.id } });
      if (person.hasMfa) await queue(db, "email", secondStepEmail(person, false));
      return personOf(db, person.id);
    });
    afterwards(runJobs);
    return person;
  },
);
