// Prints the major version of the database, e.g. 17. The tools for a backup have to be of the same one.
import { connect } from "./database.mjs";

const client = await connect();
const { rows } = await client.query("select current_setting('server_version_num')::int / 10000 as version");
await client.end();
console.log(rows[0].version);
