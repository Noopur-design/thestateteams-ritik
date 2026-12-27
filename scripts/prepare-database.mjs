// For a database of your own, e.g. in compose.yaml: makes the limited role that the app uses, runs the migrations as the owner,
// and gives the role its rights. Can run at every start.
//
//   DATABASE_URL_UNPOOLED=… APP_ROLE_PASSWORD=… node scripts/prepare-database.mjs
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { connect, stop } from "./database.mjs";

const password = process.env.APP_ROLE_PASSWORD;
if (!password) stop("APP_ROLE_PASSWORD is missing.");

const client = await connect();
const { rowCount } = await client.query("select 1 from pg_roles where rolname = 'clipbomber_app'");
await client.query(`${rowCount ? "alter" : "create"} role clipbomber_app login password ${client.escapeLiteral(password)}`);
execFileSync("node", [fileURLToPath(new URL("migrate.mjs", import.meta.url))], { stdio: "inherit" });
await client.query(await readFile(new URL("app-role.sql", import.meta.url), "utf8"));
await client.end();
console.log("The database is ready.");
