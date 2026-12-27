import "server-only";
import { pseudonym } from "./crypto";
import { sql, type Db } from "./db";
import { tooMany } from "./errors";

export type Limit = {
  /** What is counted together */
  by: "ip" | "user";
  max: number;
  /** The length of a window in seconds */
  per: number;
};

/**
 * Counts one more in a fixed window and refuses when there were too many. The counters are in the database, so they hold for all
 * servers together, and a window that has passed starts again by itself.
 */
export async function count(db: Db, name: string, who: string, { max, per }: Pick<Limit, "max" | "per">) {
  const key = `${name}:${pseudonym(who)}`;
  const row = await db.first<{ count: number; rest: number }>(sql`
    insert into rate_limits as r (key, count, expires_at) values (${key}, 1, now() + make_interval(secs => ${per}))
    on conflict (key) do update set
      count = case when r.expires_at <= now() then 1 else r.count + 1 end,
      expires_at = case when r.expires_at <= now() then excluded.expires_at else r.expires_at end
    returning count, extract(epoch from expires_at - now())::float8 as rest`);
  return { isOver: row!.count > max, rest: row!.rest };
}
export async function limit(db: Db, name: string, who: string, rule: Pick<Limit, "max" | "per">, message?: string) {
  const { isOver, rest } = await count(db, name, who, rule);
  if (isOver) throw tooMany(rest, message);
}
/** After a success, e.g. a login */
export const forget = (db: Db, name: string, who: string) => db.run(sql`delete from rate_limits where key = ${`${name}:${pseudonym(who)}`}`);
