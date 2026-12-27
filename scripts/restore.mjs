// Puts a backup of scripts/backup.mjs into a database, and compares the result with what was saved.
//
//   BACKUP_PASSPHRASE=… DATABASE_URL_UNPOOLED=… node scripts/restore.mjs <file> [--force]
//
// Refuses a database that has tables already. --force deletes everything in it first.
import { spawn } from "node:child_process";
import { createDecipheriv, scryptSync } from "node:crypto";
import { mkdtemp, open, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { connect, measure, pgSettings, stop } from "./database.mjs";

const [file, ...options] = process.argv.slice(2);
const passphrase = process.env.BACKUP_PASSPHRASE;
if (!file) stop("Which file? node scripts/restore.mjs <file>");
if (!passphrase) stop("BACKUP_PASSPHRASE is missing.");

/** Decrypts into a file that only this user can read, and checks all of it before anything reaches the database */
async function decrypt(target) {
  const input = await open(file);
  const output = await open(target, "wx", 0o600);
  try {
    const { size } = await input.stat();
    const head = Buffer.alloc(32);
    const tag = Buffer.alloc(16);
    await input.read(head, 0, 32, 0);
    await input.read(tag, 0, 16, size - 16);
    if (head.toString("latin1", 0, 4) !== "CBB1") throw new Error("This file is no backup.");
    const key = scryptSync(passphrase, head.subarray(4, 20), 32, { N: 2 ** 16, maxmem: 2 ** 27 });
    const decipher = createDecipheriv("aes-256-gcm", key, head.subarray(20, 32)).setAuthTag(tag);
    let line = Buffer.alloc(0);
    let about;
    for await (const chunk of input.createReadStream({ start: 32, end: size - 17, autoClose: false })) {
      let part = decipher.update(chunk);
      if (!about) {
        line = Buffer.concat([line, part]);
        const end = line.indexOf("\n");
        // With a wrong passphrase there is only noise, and the end of the line may never come
        if (end < 0 && line.length > 1_000_000) break;
        if (end < 0) continue;
        about = line.subarray(0, end).toString();
        part = line.subarray(end + 1);
      }
      await output.write(part);
    }
    decipher.final();
    return JSON.parse(about);
  } catch (error) {
    if (error.message === "This file is no backup.") throw error;
    throw new Error("The passphrase is wrong, or the file is damaged.", { cause: error });
  } finally {
    await input.close();
    await output.close();
  }
}

function run(command, args, input = "inherit") {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { env: pgSettings(), stdio: [input, "pipe", "inherit"] });
    let text = "";
    child.stdout.on("data", (chunk) => (text += chunk));
    child.on("error", reject).on("close", (code) => (code ? reject(new Error(`${command} failed`)) : resolve(text)));
  });
}

const started = Date.now();
const folder = await mkdtemp(path.join(tmpdir(), "clipbomber-"));
const client = await connect();
try {
  const dump = path.join(folder, "dump");
  const about = await decrypt(dump);

  const { rows } = await client.query("select count(*)::int as count from pg_tables where schemaname = 'public'");
  if (rows[0].count && !options.includes("--force"))
    throw new Error(`This database has ${rows[0].count} tables already. To delete everything in it first, add --force.`);
  await client.query("drop schema if exists public cascade; create schema public");

  // The schema is there already, so that line is left out
  const list = path.join(folder, "list");
  await writeFile(list, (await run("pg_restore", ["--list", dump])).replace(/^.* SCHEMA - public .*$/m, ""));
  const { database } = (await client.query("select current_database() as database")).rows[0];
  await run("pg_restore", ["--no-owner", "--no-privileges", "--exit-on-error", "--single-transaction", `--use-list=${list}`, `--dbname=${database}`, dump]);

  // Both belong to the database and not to its tables, so they are in no backup
  for (const [name, value] of [
    ["statement_timeout", "15s"],
    ["idle_in_transaction_session_timeout", "15s"],
  ])
    await client.query(`alter database ${client.escapeIdentifier(database)} set ${name} = '${value}'`);
  if ((await client.query("select 1 from pg_roles where rolname = 'clipbomber_app'")).rowCount)
    await client.query(await readFile(new URL("app-role.sql", import.meta.url), "utf8"));
  else console.warn("The role clipbomber_app does not exist here. Create it and run scripts/app-role.sql if DATABASE_URL uses it.");

  const now = await measure(client);
  const wrong = [...new Set([...Object.keys(about.tables), ...Object.keys(now)])].filter(
    (name) => now[name]?.rows !== about.tables[name]?.rows || now[name]?.sum !== about.tables[name]?.sum,
  );
  if (wrong.length) throw new Error(`These tables are not the same as in the backup: ${wrong.join(", ")}`);
  const count = Object.values(now).reduce((sum, table) => sum + table.rows, 0);
  console.log(
    `Restored the backup of ${about.madeAt} in ${((Date.now() - started) / 1000).toFixed(1)} seconds. All ${count} rows in ${Object.keys(now).length} tables are the same.`,
  );
} catch (error) {
  console.error("The backup was not restored.", error.message);
  process.exitCode = 1;
} finally {
  await client.end();
  await rm(folder, { recursive: true, force: true });
}
