import "server-only";
import { db, sql } from "@/lib/server/db";
import { env } from "@/lib/server/env";
import { log } from "@/lib/server/log";
import { readCookie } from "@/lib/server/sessions";

/** Each server asks at most once in this time, so the switch takes a few seconds to reach everybody */
const FRESH = 5_000;
/** Visitors do not wait longer than this for the answer */
const PATIENCE = 1_000;

let known = { isOff: false, until: 0 };
let asking: Promise<boolean> | undefined;

/**
 * On Vercel the answer comes from its cache (app/site-state), which does not keep the database awake. Elsewhere the address of a request
 * may be made up by a visitor, so the server must not call it, and asks the database.
 */
async function find(request: Request) {
  if (!env.isOnVercel) return !!(await db.first(sql`select 1 from site_parts where state = 'live' and key = 'switches' and value->'isOffline' = 'true'`));
  const response = await fetch(new URL("/site-state", request.url), { signal: AbortSignal.timeout(PATIENCE) });
  if (!response.ok) throw new Error(`The state of the site was answered with ${response.status}`);
  return ((await response.json()) as { isOffline: boolean }).isOffline;
}

async function ask(request: Request) {
  // Without an answer, what was known before stays. At first that is: the site is on.
  let isOff = known.isOff;
  let timer: NodeJS.Timeout | undefined;
  try {
    const tooLate = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("The answer took too long")), PATIENCE);
    });
    isOff = await Promise.race([find(request), tooLate]);
  } catch (error) {
    log.warn("The kill switch could not be read", { error });
  }
  clearTimeout(timer);
  known = { isOff, until: Date.now() + FRESH };
  asking = undefined;
  return isOff;
}

/** Whether the whole site was switched off in the panel */
const isSwitchedOff = async (request: Request) => (Date.now() < known.until ? known.isOff : (asking ??= ask(request)));

/**
 * The preview in the panel goes on showing the pages. It is enough that there is a session, whoever it belongs to: the page itself
 * shows the same message to everybody without a draft, see SiteProvider.
 */
export const isClosedFor = async (request: Request) => !readCookie(request) && (await isSwitchedOff(request));

/** For tests */
export const forgetSwitch = () => {
  known = { isOff: false, until: 0 };
};
