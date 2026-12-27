import "server-only";
import type { Area } from "@/lib/admin/types";
import type { Db } from "@/lib/server/db";
import { asPage, pageQuery, readCursor, route } from "@/lib/server/http";
import type { Page } from "./office";

/** A person clicks, a script does not stop */
export const READS = [{ by: "user", max: 300, per: 60 } as const];

type Spec<T> = { name: string; about: string; area: Area; query?: typeof pageQuery; read: (db: Db, page: Page) => Promise<T[]> };
/** A route with one page of a list, the newest first */
export const listRoute = <T extends { id: string; createdAt: string }>({ name, about, area, query = pageQuery, read }: Spec<T>) =>
  route({ name, about, access: { area }, query, limits: READS }, async ({ db, query: { limit, cursor } }) =>
    asPage(await read(db, { limit, after: readCursor(cursor) }), limit),
  );
