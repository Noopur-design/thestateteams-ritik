import "server-only";
import pg from "pg";
import { env } from "./env";
import { log } from "./log";

/** A piece of SQL with its values apart from it, so that no input can become a command */
export class Sql {
  constructor(
    readonly parts: readonly string[],
    readonly values: readonly unknown[],
  ) {}
}
/** sql`select * from users where id = ${id}`. Another sql`…` in it becomes part of the text, everything else a value. */
export const sql = (parts: TemplateStringsArray, ...values: unknown[]) => new Sql(parts, values);

const compile = ({ parts, values }: Sql) => {
  const list: unknown[] = [];
  const text = (piece: Sql): string => piece.parts.map((part, i) => part + (i < piece.values.length ? put(piece.values[i]) : "")).join("");
  const put = (value: unknown) => (value instanceof Sql ? text(value) : `$${list.push(value)}`);
  return { text: text(new Sql(parts, values)), values: list };
};

export type Row = Record<string, unknown>;
export type Db = {
  rows: <T = Row>(query: Sql) => Promise<T[]>;
  /** The first row, or undefined */
  first: <T = Row>(query: Sql) => Promise<T | undefined>;
  /** How many rows were changed */
  run: (query: Sql) => Promise<number>;
  /** All or nothing. Inside of a transaction it is the same transaction. */
  transaction: <T>(work: (db: Db) => Promise<T>) => Promise<T>;
};

const { types } = pg;
/** With the microseconds, if there are any. Lists go on after the time of their last row, and a rounded one would skip rows. */
const toIso = (text: string) => new Date(text).toISOString().replace("Z", `${/\.\d{3}(\d+)/.exec(text)?.[1] ?? ""}Z`);
const parsers: Record<number, (text: string) => unknown> = {
  // A day stays "2026-12-31", whatever the time zone of the server
  [types.builtins.DATE]: (text) => text,
  [types.builtins.NUMERIC]: Number,
  [types.builtins.INT8]: Number,
  [types.builtins.TIMESTAMPTZ]: toIso,
};
const typeParsers = { getTypeParser: (id: number, format?: "text" | "binary") => parsers[id] ?? types.getTypeParser(id, format as "text") };

let pool: pg.Pool | undefined;
function open() {
  if (pool) return pool;
  const connectionString = env.databaseUrl;
  if (!connectionString) throw new Error("DATABASE_URL is missing");
  pool = new pg.Pool({
    connectionString,
    // Each instance needs few connections, and the database has a limit for all instances together
    max: Number(process.env.DATABASE_POOL ?? 5),
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 5_000,
    query_timeout: 17_000,
    allowExitOnIdle: true,
    ...(/@(localhost|127\.0\.0\.1|db)[:/]/.test(connectionString) ? {} : { ssl: { rejectUnauthorized: true } }),
    types: typeParsers as pg.CustomTypesConfig,
  });
  // A connection that breaks while nobody uses it is replaced by the pool
  pool.on("error", (error) => log.warn("A database connection broke", { error }));
  return pool;
}

type Runner = { query: (config: { text: string; values: unknown[] }) => Promise<pg.QueryResult> };
const using = (runner: () => Runner, transaction: Db["transaction"]): Db => ({
  rows: async <T>(query: Sql) => (await runner().query(compile(query))).rows as T[],
  first: async <T>(query: Sql) => (await runner().query(compile(query))).rows[0] as T | undefined,
  run: async (query) => (await runner().query(compile(query))).rowCount ?? 0,
  transaction,
});

export const db: Db = using(open, async (work) => {
  const client = await open().connect();
  try {
    await client.query("begin");
    const inside: Db = using(
      () => client,
      (more) => more(inside),
    );
    const result = await work(inside);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
});

export async function closeDb() {
  await pool?.end();
  pool = undefined;
}
