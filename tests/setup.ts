import { execFileSync } from "node:child_process";
import pg from "pg";

/** A database that is made new for every run. Never the one you work with: its name has to contain "test". */
const url = process.env.TEST_DATABASE_URL ?? "postgres://clipbomber_owner:local-owner@localhost:5433/clipbomber_test";

export default async function setup() {
  if (!/test/.test(new URL(url).pathname)) throw new Error("TEST_DATABASE_URL has to name a database with “test” in its name");
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  await client.query("drop schema public cascade; create schema public");
  await client.end();
  execFileSync("node", ["scripts/migrate.mjs"], { env: { ...process.env, DATABASE_URL: url, DATABASE_URL_UNPOOLED: url }, stdio: "pipe" });
  Object.assign(process.env, {
    DATABASE_URL: url,
    APP_SECRET: "only-for-tests-0123456789-0123456789",
    SETUP_CODE: "setup-code-for-tests",
    CRON_SECRET: "cron-secret-for-tests",
    TRUSTED_PROXIES: "1",
  });
}
