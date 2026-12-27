// Brings the database to the state of migrations/. Every file runs once, in order, each in its own transaction.
//
//   node scripts/migrate.mjs            runs what is missing
//   node scripts/migrate.mjs status     lists the migrations
//   node scripts/migrate.mjs down       takes back the last one
//   node scripts/migrate.mjs deploy     for the build on the hosting: does nothing without a database, or in a preview
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const FOLDER = path.join(path.dirname(fileURLToPath(import.meta.url)), "../migrations");
/** Any number that nobody else uses: two builds at once must not migrate at once */
const LOCK = 727_301_944;
const command = process.argv[2] ?? "up";
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (command === "deploy") {
  if (!url) {
    console.log("No database is connected, so there is nothing to migrate.");
    process.exit(0);
  }
  // A preview may show code that is not finished. It must not change the database of the live site.
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production" && !process.env.MIGRATE_PREVIEWS) {
    console.log("This is a preview, so the database stays as it is.");
    process.exit(0);
  }
}
if (!url) {
  console.error("DATABASE_URL is missing.");
  process.exit(1);
}

const isLocal = /@(localhost|127\.0\.0\.1|db)[:/]/.test(url);
const client = new pg.Client({ connectionString: url, ssl: isLocal ? false : { rejectUnauthorized: true }, connectionTimeoutMillis: 15_000 });
await client.connect();
try {
  await client.query("set statement_timeout = 0");
  await client.query("select pg_advisory_lock($1)", [LOCK]);
  await client.query(
    "create table if not exists schema_migrations (name text primary key, checksum text not null, applied_at timestamptz not null default now())",
  );
  const { rows } = await client.query("select name, checksum from schema_migrations order by name");
  const applied = new Map(rows.map(({ name, checksum }) => [name, checksum]));
  const names = (await readdir(FOLDER))
    .filter((file) => file.endsWith(".up.sql"))
    .map((file) => file.slice(0, -".up.sql".length))
    .sort();
  const read = (name, way) => readFile(path.join(FOLDER, `${name}.${way}.sql`), "utf8");
  const sum = (text) => createHash("sha256").update(text).digest("hex");
  const run = async (sql, note, values) => {
    await client.query("begin");
    try {
      await client.query("set local lock_timeout = '10s'");
      await client.query(sql);
      await client.query(note, values);
      await client.query("commit");
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  };

  for (const name of names)
    if (applied.has(name) && applied.get(name) !== sum(await read(name, "up")))
      throw new Error(`${name} was changed after it had run. Write a new migration instead.`);

  if (command === "status") for (const name of names) console.log(applied.has(name) ? "done   " : "missing", name);
  else if (command === "down") {
    const last = [...applied.keys()].at(-1);
    if (!last) console.log("There is nothing to take back.");
    else {
      await run(await read(last, "down"), "delete from schema_migrations where name = $1", [last]);
      console.log(`Took back ${last}`);
    }
  } else {
    const missing = names.filter((name) => !applied.has(name));
    for (const name of missing) {
      const text = await read(name, "up");
      await run(text, "insert into schema_migrations (name, checksum) values ($1, $2)", [name, sum(text)]);
      console.log(`Ran ${name}`);
    }
    if (!missing.length) console.log("The database is up to date.");
  }
} catch (error) {
  console.error("The migration failed.", error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
