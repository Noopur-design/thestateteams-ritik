import "server-only";
import { db, sql } from "@/lib/server/db";
import { runJobs } from "@/lib/server/jobs";
import type { Log } from "@/lib/server/log";
import { storage } from ".";

/** Files in one go. The rest follows on the next day. */
const MOST_FILES = 500;
const MOST_JOBS = 50;

async function removeFiles(files: { id: string; path: string }[]) {
  if (!files.length) return 0;
  // The rows come last: if the storage does not answer, the next day tries it again
  await storage().remove(files.map(({ path }) => path));
  return db.run(sql`delete from uploads where id = any(${files.map(({ id }) => id)}::uuid[])`);
}

const steps = {
  jobs: () => runJobs(MOST_JOBS),
  sessions: () => db.run(sql`delete from sessions where expires_at < now()`),
  links: () => db.run(sql`delete from user_tokens where expires_at < now()`),
  limits: () => db.run(sql`delete from rate_limits where expires_at < now()`),
  answers: () => db.run(sql`delete from idempotency_keys where created_at < now() - interval '2 days'`),
  doneJobs: () => db.run(sql`delete from jobs where status = 'done' and updated_at < now() - interval '14 days'`),
  /** Uploads that were started and never finished, or refused */
  halfUploads: async () =>
    removeFiles(await db.rows(sql`select id, path from uploads where status = 'pending' and created_at < now() - interval '1 day' limit ${MOST_FILES}`)),
  /**
   * Files that neither the draft, the site nor a kept version names. They stay for 30 more days, counted from the first day that
   * nothing needed them. Their random names are looked for in all texts at once.
   */
  unusedFiles: async () => {
    await db.run(sql`
      with texts as (select value::text as text from site_parts union all select changes::text from site_versions),
      needed as (select distinct found[1] as path from texts, regexp_matches(text, '[0-9a-f]{32}[.][a-z0-9]{3,4}', 'g') as found)
      update uploads set unused_since = case when unused_since is null then now() end
      where status = 'ready' and (unused_since is null) <> (path in (select path from needed))`);
    return removeFiles(
      await db.rows(sql`select id, path from uploads where status = 'ready' and unused_since < now() - interval '30 days' limit ${MOST_FILES}`),
    );
  },
  /** Jobs that were given up. They hold an encrypted enquiry or email. */
  deadJobs: () => db.run(sql`delete from jobs where status = 'dead' and updated_at < now() - interval '90 days'`),
  /** What was deleted in the panel goes for good. Until then a developer can bring it back after a mistake. */
  papers: () => db.run(sql`delete from papers where deleted_at < now() - interval '90 days'`),
  enquiries: () => db.run(sql`delete from leads where deleted_at < now() - interval '90 days'`),
  clients: () => db.run(sql`delete from clients where deleted_at < now() - interval '90 days'`),
};

/** The work of every night. Each step stands alone, so that one that fails does not stop the others. */
export async function cleanUp(log: Log) {
  const counts: Record<string, number> = {};
  const failed: string[] = [];
  for (const [name, step] of Object.entries(steps)) {
    try {
      counts[name] = await step();
    } catch (error) {
      failed.push(name);
      log.error("A step of the daily job failed", { step: name, error });
    }
  }
  return { counts, failed };
}
