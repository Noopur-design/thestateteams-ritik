// Empties the database on this computer and makes its tables again. Never works on another computer.
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { connect, isLocal, stop, url } from "./database.mjs";

if (!url) stop("DATABASE_URL_UNPOOLED is missing.");
if (!isLocal(url) || process.env.VERCEL || process.env.NODE_ENV === "production") stop("This only works for a database on your own computer.");

const client = await connect();
await client.query("drop schema public cascade; create schema public");
execFileSync("node", [fileURLToPath(new URL("migrate.mjs", import.meta.url))], { stdio: "inherit" });
if ((await client.query("select 1 from pg_roles where rolname = 'clipbomber_app'")).rowCount)
  await client.query(await readFile(new URL("app-role.sql", import.meta.url), "utf8"));
await client.end();
