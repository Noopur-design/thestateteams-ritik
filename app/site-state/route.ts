import { withChanges } from "@/lib/cms/defaults";
import { getPublished } from "@/lib/server/site/published";

export const dynamic = "force-static";

/** What proxy.ts has to know for every page. It is cached like the pages and renewed when somebody publishes, so no visitor wakes the database. */
export const GET = async () => Response.json({ isOffline: withChanges(await getPublished()).switches.isOffline });
