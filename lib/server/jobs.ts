import "server-only";
import { decrypt, encrypt } from "./crypto";
import { db as pool, sql, type Db } from "./db";
import { canSendEmail, sendEmail, type Email } from "./email";
import { env } from "./env";
import { log } from "./log";

type Jobs = {
  email: Email;
  /** An enquiry for the address in FORM_ENDPOINT */
  forward: Record<string, unknown>;
};
const MOST_ATTEMPTS = 6;

/** Hands an enquiry to the address in FORM_ENDPOINT */
export async function forward(payload: Jobs["forward"], id: string) {
  if (!env.formEndpoint) return;
  const response = await fetch(env.formEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", "Idempotency-Key": id },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`The form service answered with ${response.status}`);
}

/** Handlers may run twice for the same job, so they pass its id on to the service, which then acts once */
const handlers: { [K in keyof Jobs]: (payload: Jobs[K], id: string) => Promise<void> } = { email: sendEmail, forward };

/** Puts work into the queue, in the same transaction as what it belongs to. What it carries may be personal, so it is encrypted. */
export async function queue<K extends keyof Jobs>(db: Db, kind: K, payload: Jobs[K]) {
  if (kind === "email" && !canSendEmail()) return;
  await db.run(sql`insert into jobs (kind, payload) values (${kind}, ${JSON.stringify({ data: encrypt(JSON.stringify(payload), "job") })})`);
}

type Job = { id: string; kind: keyof Jobs; payload: { data: string }; attempts: number };

/** Runs what is waiting. Several servers may do this at once: each job is taken by one of them, and comes back if that one dies. */
export async function runJobs(most = 10) {
  let done = 0;
  for (; done < most; done++) {
    const job = await pool.first<Job>(sql`
      update jobs set attempts = attempts + 1, run_after = now() + interval '2 minutes'
      where id = (select id from jobs where status = 'waiting' and run_after <= now() order by run_after limit 1 for update skip locked)
      returning id, kind, payload, attempts`);
    if (!job) break;
    // No connection to the database is held while another service is asked, because that may take long
    try {
      await handlers[job.kind](JSON.parse(decrypt(job.payload.data, "job")), job.id);
      // Nothing personal stays behind
      await pool.run(sql`update jobs set status = 'done', payload = '{}', last_error = null where id = ${job.id}`);
    } catch (error) {
      const isDead = job.attempts >= MOST_ATTEMPTS;
      // 1, 4, 16 … minutes, and a little chance, so that they do not all come back at once
      const wait = 60 * 4 ** (job.attempts - 1) * (0.8 + Math.random() * 0.4);
      await pool.run(sql`
        update jobs set status = ${isDead ? "dead" : "waiting"}, last_error = ${String(error).slice(0, 300)}, run_after = now() + make_interval(secs => ${wait})
        where id = ${job.id}`);
      log[isDead ? "error" : "warn"]("A job failed", { job: job.id, kind: job.kind, attempts: job.attempts, error });
    }
  }
  return done;
}
