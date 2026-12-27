// Starts the website in the Docker image: node start.mjs
import http from "node:http";
import { createRequire } from "node:module";
import { setTimeout as wait } from "node:timers/promises";
import pg from "pg";

/** Node.js cuts off every request after five minutes. A large video from a phone takes longer. */
const LONGEST_UPLOAD = 2 * 3_600_000;
/** After a restart of the computer, the database needs a moment. Without it, visitors would see the pages as they are in the code. */
const PATIENCE = 60_000;

const make = http.createServer;
http.createServer = (...options) => Object.assign(make(...options), { requestTimeout: LONGEST_UPLOAD });

const connectionString = process.env.DATABASE_URL;
const until = Date.now() + PATIENCE;
while (connectionString) {
  const client = new pg.Client({ connectionString, connectionTimeoutMillis: 3_000 });
  try {
    await client.connect();
    await client.query("select 1");
    break;
  } catch (error) {
    if (Date.now() > until) {
      console.warn(`The website starts without its database: ${error.message}`);
      break;
    }
    await wait(1_000);
  } finally {
    await client.end().catch(() => undefined);
  }
}

createRequire(import.meta.url)("./server.js");
