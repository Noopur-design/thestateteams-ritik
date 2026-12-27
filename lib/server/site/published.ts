import "server-only";
import type { SiteDoc } from "@/lib/cms/types";

/** What was published in the panel, or null without a database. Cached until refreshSite() is called. */
export async function getPublished(): Promise<Partial<SiteDoc> | null> {
  return null;
}
/** After publishing: every page shows the new state from the next request on */
export function refreshSite() {}
