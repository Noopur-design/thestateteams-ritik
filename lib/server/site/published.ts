import "server-only";
import { revalidateTag, unstable_cache } from "next/cache";
import { cache } from "react";
import { withChanges } from "@/lib/cms/defaults";
import { withoutBodies } from "@/lib/cms/posts";
import type { SiteDoc } from "@/lib/cms/types";
import { usesByVideo } from "@/lib/cms/uses";
import { db, sql } from "@/lib/server/db";
import { isLive } from "@/lib/server/env";
import { log } from "@/lib/server/log";

const TAG = "site";
/** Publishing empties the cache at once. This is only the net below it, and long enough to let the database sleep. */
const HOUR = 3600;
type Parts = Partial<SiteDoc>;

const noWords = {
  title: "",
  name: "",
  recordings: "",
  searchTitle: "",
  text: "",
  description: "",
  headline: "",
  intro: "",
  points: [],
  sources: [],
  questions: [],
};
/** Pages carry their data with them, so what visitors do not see stays out of it: videos that show nowhere, hidden clips, reviews and articles, and the words of hidden services */
export function forVisitors({ media, portfolio, reviews, services, posts, ...parts }: Parts): Parts {
  const shown: Parts = {
    ...parts,
    ...(portfolio && { portfolio: portfolio.filter(({ isHidden }) => !isHidden) }),
    ...(reviews && { reviews: reviews.filter(({ isHidden }) => !isHidden) }),
    ...(posts && { posts: posts.filter(({ isHidden }) => !isHidden) }),
    // Their addresses stay, because links to them have to be left out
    ...(services && { services: services.map((service) => (service.isHidden ? { ...service, ...noWords } : service)) }),
  };
  if (!media) return shown;
  const uses = usesByVideo(withChanges(shown));
  return { ...shown, media: media.filter(({ id }) => uses.has(id)) };
}

/** What goes along with every page */
export const forEveryPage = (parts: Parts | null) => parts && withoutBodies(parts);

/** What was published, without a cache */
export async function readPublished(): Promise<Parts> {
  const rows = await db.rows<{ key: keyof SiteDoc; value: unknown }>(sql`select key, value from site_parts where state = 'live'`);
  return forVisitors(Object.fromEntries(rows.map(({ key, value }) => [key, value])));
}

/**
 * All servers share this cache, and every page that asks it is made again when the tag expires. Whether there is a database is part
 * of the key: a build without one must not leave "nothing was published" behind for a server that has one.
 */
const readCached = unstable_cache(async (hasDatabase: boolean) => (hasDatabase ? readPublished() : null), ["published"], { tags: [TAG], revalidate: HOUR });

/** A page that was made without the database is made again after a few seconds instead of minutes. The shortest time of a page counts. */
const tryAgainSoon = unstable_cache(async () => true, ["published-again"], { tags: [TAG], revalidate: 10 });

let lastKnown: Parts = {};

/** What was published in the panel, or null without a database. While the database does not answer, it is what was known before. */
export const getPublished = cache(async (): Promise<Parts | null> => {
  try {
    const parts = await readCached(isLive());
    if (parts) lastKnown = parts;
    // The image for Docker is built without a database and may run with one, see expireTime in next.config.ts
    else if (process.env.DOCKER) await tryAgainSoon();
    return parts;
  } catch (error) {
    log.error("The published site could not be read", { error });
    await tryAgainSoon();
    return lastKnown;
  }
});

/** The whole site as visitors see it, for what the server writes itself, such as titles and the list of pages */
export const getSite = async () => withChanges(await getPublished());

/**
 * After publishing: every page shows the new state from the next request on. A route can call this inside of its transaction, because
 * Next.js empties the cache when the route is done.
 */
export function refreshSite() {
  try {
    revalidateTag(TAG, { expire: 0 });
  } catch (error) {
    // Outside of a request, e.g. in a test or a script. The site follows by itself within an hour.
    log.warn("The pages could not be refreshed", { error });
  }
}
