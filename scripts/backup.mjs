// Saves the whole database into one encrypted file.
//
//   BACKUP_PASSPHRASE=… node scripts/backup.mjs [file]
//
// The file starts with "CBB1", the salt and the start value, and ends with the check value of AES-256-GCM. In between, encrypted:
// one line of JSON that says what is in it, and the output of pg_dump. pg_dump must not be older than the database.
import { spawn } from "node:child_process";
import { createCipheriv, randomBytes, scryptSync } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import { finished } from "node:stream/promises";
import { connect, measure, pgSettings, stop, withoutRows } from "./database.mjs";

const passphrase = process.env.BACKUP_PASSPHRASE ?? "";
if (passphrase.length < 20) stop("BACKUP_PASSPHRASE is missing, or shorter than 20 characters.");
const file = path.resolve(process.argv[2] ?? `backups/clipbomber-${new Date().toISOString().slice(0, 16).replace(":", "")}.dump.enc`);
await mkdir(path.dirname(file), { recursive: true });

const started = Date.now();
const client = await connect();
const unfinished = `${file}.part`;
try {
  // pg_dump reads the same moment that is measured here, even if somebody is working in the panel
  await client.query("begin isolation level repeatable read, read only");
  const { rows } = await client.query("select pg_export_snapshot() as snapshot");
  const about = { madeAt: new Date().toISOString(), tables: await measure(client) };

  const salt = randomBytes(16);
  const start = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", scryptSync(passphrase, salt, 32, { N: 2 ** 16, maxmem: 2 ** 27 }), start);
  const output = createWriteStream(unfinished, { mode: 0o600 });
  output.write(Buffer.concat([Buffer.from("CBB1"), salt, start]));
  cipher.pipe(output, { end: false });
  cipher.write(`${JSON.stringify(about)}\n`);

  const dump = spawn(
    "pg_dump",
    [
      "--format=custom",
      "--no-owner",
      "--no-privileges",
      "--schema=public",
      `--snapshot=${rows[0].snapshot}`,
      ...withoutRows.map((name) => `--exclude-table-data=public.${name}`),
    ],
    { env: pgSettings(), stdio: ["ignore", "pipe", "inherit"] },
  );
  const exit = new Promise((resolve, reject) => dump.on("error", reject).on("close", resolve));
  dump.stdout.pipe(cipher);
  await Promise.all([finished(cipher), exit]);
  if ((await exit) !== 0) throw new Error("pg_dump failed");
  output.end(cipher.getAuthTag());
  await finished(output);
  await rename(unfinished, file);
  const { size } = await stat(file);
  const count = Object.values(about.tables).reduce((sum, table) => sum + table.rows, 0);
  console.log(`Saved ${count} rows in ${(size / 1024).toFixed(0)} KB, in ${((Date.now() - started) / 1000).toFixed(1)} seconds: ${file}`);
} catch (error) {
  await rm(unfinished, { force: true });
  console.error("There is no backup.", error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
