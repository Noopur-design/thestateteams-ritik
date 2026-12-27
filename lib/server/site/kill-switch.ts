import "server-only";
import { db, sql } from "@/lib/server/db";
import { log } from "@/lib/server/log";
import { readCookie } from "@/lib/server/sessions";

/** Each server asks the database at most once in this time, so the switch takes a few seconds to reach everybody */
const FRESH = 5_000;
/** Visitors do not wait longer than this for the answer */
const PATIENCE = 1_000;

let known = { isOff: false, until: 0 };
let asking: Promise<boolean> | undefined;

async function ask() {
  let isOff = false;
  let timer: NodeJS.Timeout | undefined;
  try {
    const tooLate = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("The database took too long")), PATIENCE);
    });
    const found = db.first(sql`select 1 from site_parts where state = 'live' and key = 'switches' and value->'isOffline' = 'true'`);
    isOff = !!(await Promise.race([found, tooLate]));
  } catch (error) {
    // Without an answer the site stays on
    log.warn("The kill switch could not be read", { error });
  }
  clearTimeout(timer);
  known = { isOff, until: Date.now() + FRESH };
  asking = undefined;
  return isOff;
}

/** Whether the whole site was switched off in the panel */
export const isSwitchedOff = async () => (Date.now() < known.until ? known.isOff : (asking ??= ask()));

/**
 * The preview in the panel goes on showing the pages. It is enough that there is a session, whoever it belongs to: the page itself
 * shows the same message to everybody without a draft, see SiteProvider.
 */
export const isClosedFor = async (request: Request) => !readCookie(request) && (await isSwitchedOff());

/** For tests */
export const forgetSwitch = () => {
  known = { isOff: false, until: 0 };
};
