import "server-only";
import { changeSite, isAboutSite, isSame, withoutOldest, type Operation, type SiteKey, type SiteState, type Versions } from "@/lib/admin/site-state";
import type { Version } from "@/lib/admin/types";
import { sql, type Db } from "@/lib/server/db";
import type { User } from "@/lib/server/sessions";
import type { Page } from "./office";

type Part = { state: keyof SiteState; key: SiteKey; value: unknown; version: number };

/** The draft and what is published, each part with the version of its row */
export async function readSite(db: Db): Promise<SiteState & { versions: Versions }> {
  const site = { draft: {}, live: {}, versions: {} as Versions };
  for (const { state, key, value, version } of await db.rows<Part>(sql`select state, key, value, version from site_parts`)) {
    Object.assign(site[state], { [key]: value });
    site.versions[`${state}/${key}`] = version;
  }
  return site;
}

/** The published versions, the newest first, with everything that was different from the first version of the site */
export const listVersions = (db: Db, { limit, after }: Page) =>
  db.rows<Omit<Version, "at" | "by"> & { createdAt: string; author: string }>(sql`
    select id, author, note, changes, is_switch as "isSwitch", created_at as "createdAt" from site_versions
    ${after ? sql`where created_at < ${after.createdAt} or (created_at = ${after.createdAt} and id > ${after.id}::uuid)` : sql``}
    order by created_at desc, id limit ${limit + 1}`);

async function addVersion(db: Db, { live }: SiteState, note: string, isSwitch: boolean, user: User) {
  // Not now(), which is the same for everything in one transaction. Two at the same moment stay in their order.
  await db.run(sql`
    insert into site_versions (author, user_id, note, changes, is_switch, created_at)
    values (${user.name}, ${user.id}, ${note}, ${JSON.stringify(live)}, ${isSwitch},
      greatest(clock_timestamp(), (select max(created_at) + interval '1 millisecond' from site_versions)))`);
  const all = await db.rows<{ id: string; isSwitch: boolean }>(sql`select id, is_switch as "isSwitch" from site_versions order by created_at desc, id`);
  const kept = withoutOldest(all);
  const gone = all.filter((version) => !kept.includes(version)).map(({ id }) => id);
  if (gone.length) await db.run(sql`delete from site_versions where id = any(${gone}::uuid[])`);
}

/** The state of the site while operations change it. Nothing is written before save(). */
export async function openSite(db: Db, user: User) {
  const { versions, ...before } = await readSite(db);
  let site: SiteState = before;
  return {
    versions,
    async change(operation: Operation) {
      if (!isAboutSite(operation)) return;
      site = changeSite(site, operation);
      if (operation.type === "site.publish") await addVersion(db, site, operation.note, !!operation.parts, user);
    },
    /** Writes the rows that are different now, and returns their new versions */
    async save() {
      const changed: Versions = {};
      for (const state of ["draft", "live"] as const) {
        const [old, now] = [before[state], site[state]];
        for (const key of new Set([...Object.keys(old), ...Object.keys(now)]) as Set<SiteKey>) {
          if (key in old === key in now && isSame(old[key], now[key])) continue;
          const row = `${state}/${key}`;
          if (key in now) {
            const saved = await db.first<{ version: number }>(sql`
              insert into site_parts (state, key, value, updated_by) values (${state}, ${key}, ${JSON.stringify(now[key])}, ${user.id})
              on conflict (state, key) do update set value = excluded.value, version = default, updated_by = excluded.updated_by
              returning version`);
            changed[row] = saved!.version;
          } else {
            await db.run(sql`delete from site_parts where state = ${state} and key = ${key}`);
            changed[row] = 0;
          }
        }
      }
      return changed;
    },
  };
}
