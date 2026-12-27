import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import pg from "pg";

/** Every run starts with a panel that nobody has set up yet */
export default async function setup() {
  const url = process.env.E2E_DATABASE_URL ?? "postgres://clipbomber_owner:local-owner@localhost:5433/clipbomber_test";
  if (!/test/.test(new URL(url).pathname)) throw new Error("E2E_DATABASE_URL has to name a database with “test” in its name");
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  await client.query("drop schema public cascade; create schema public");
  execFileSync("node", ["scripts/migrate.mjs"], { env: { ...process.env, DATABASE_URL_UNPOOLED: url }, stdio: "pipe" });
  // The rights went away with the tables
  if (process.env.E2E_APP_DATABASE_URL) await client.query(readFileSync("scripts/app-role.sql", "utf8"));
  await client.end();
}
