import "server-only";
import { db as pool, sql, type Db } from "../db";

/** Long enough that nobody guesses it before the owner is there */
export const SETUP_CODE_LENGTH = 12;

/** Removed accounts count as well: the setup works once in the life of a database */
export const hasAccounts = async (db: Db = pool) => !!(await db.first(sql`select 1 from users limit 1`));
