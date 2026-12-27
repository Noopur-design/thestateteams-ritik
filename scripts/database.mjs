// What the scripts for the database have in common
import pg from "pg";

/** The direct address of the owner of the database, not the one of the app, which may only change rows */
export const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

export function stop(message) {
  console.error(message);
  process.exit(1);
}

export const isLocal = (address) => ["localhost", "127.0.0.1", "[::1]", "db"].includes(new URL(address).hostname);

export async function connect(address = url) {
  if (!address) stop("DATABASE_URL_UNPOOLED is missing.");
  const client = new pg.Client({
    connectionString: address,
    ssl: isLocal(address) ? false : { rejectUnauthorized: true },
    connectionTimeoutMillis: 15_000,
  });
  await client.connect();
  await client.query("set statement_timeout = 0; set timezone = 'UTC'");
  return client;
}

/** The address as settings for pg_dump and pg_restore. As an argument, everybody on this computer could read the password in the list of processes. */
export function pgSettings(address = url) {
  const { hostname, port, username, password, pathname } = new URL(address);
  return {
    ...process.env,
    PGHOST: hostname,
    PGPORT: port || "5432",
    PGUSER: decodeURIComponent(username),
    PGPASSWORD: decodeURIComponent(password),
    PGDATABASE: decodeURIComponent(pathname.slice(1)),
    // Checks the certificate against those that this computer trusts
    ...(isLocal(address) ? { PGSSLMODE: "prefer" } : { PGSSLMODE: "verify-full", PGSSLROOTCERT: "system" }),
    PGOPTIONS: "",
  };
}

/** How many rows each table has, and a sum over their contents that does not depend on the order */
export async function measure(client) {
  const { rows } = await client.query("select tablename as name from pg_tables where schemaname = 'public' order by tablename");
  const tables = {};
  for (const { name } of rows) {
    if (withoutRows.includes(name)) continue;
    const table = client.escapeIdentifier(name);
    const result = await client.query(
      `select count(*)::int as rows, coalesce(sum(('x' || left(md5(t::text), 15))::bit(60)::bigint), 0)::text as sum from ${table} t`,
    );
    tables[name] = result.rows[0];
  }
  return tables;
}

/** Tables that a backup keeps empty. A restored backup must not open sessions and links again that had ended. */
export const withoutRows = ["sessions", "user_tokens", "rate_limits", "idempotency_keys"];
