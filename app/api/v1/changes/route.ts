import { isAboutSite } from "@/lib/admin/site-state";
import { runChanges } from "@/lib/server/data/changes";
import { changesSchema } from "@/lib/server/data/schemas";
import { route } from "@/lib/server/http";
import { refreshSite } from "@/lib/server/site/published";

export const POST = route(
  {
    name: "changes.run",
    about: "Changes the website, the enquiries, clients, quotations, invoices and business details: all of the operations, or none",
    access: { area: ["site", "office", "system"], write: true },
    body: changesSchema,
    // The library with all its videos comes in one piece
    maxBody: 4 * 1024 * 1024,
    limits: [{ by: "user", max: 240, per: 60 }],
    isOnce: true,
  },
  async ({ db, user, body, requestId }) => {
    const versions = await runChanges(db, user, body, requestId);
    // Next.js empties the cache when this route is done, so after the transaction
    if (body.operations.some(isAboutSite) && Object.keys(versions).some((row) => row.startsWith("live/"))) refreshSite();
    return { versions };
  },
);
