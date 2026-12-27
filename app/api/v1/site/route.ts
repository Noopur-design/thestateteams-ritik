import { canOpen } from "@/lib/admin/policy";
import { READS } from "@/lib/server/data/lists";
import { readSite } from "@/lib/server/data/site";
import { route } from "@/lib/server/http";
import { readPublished } from "@/lib/server/site/published";

export const GET = route(
  {
    name: "site.read",
    about: "What was changed on the website: the draft, what is published, and the version of each part",
    // Quotations are written with the prices of the website
    access: { area: ["site", "office"] },
    limits: READS,
  },
  async ({ db, user }) => {
    if (canOpen(user.role, "site")) return readSite(db);
    // The others get what every visitor sees
    const live = await readPublished();
    return { draft: live, live, versions: {} };
  },
);
