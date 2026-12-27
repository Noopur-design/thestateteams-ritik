// The last way back into the panel, when no owner can log in any more. For a developer who has the address of the database.
//
//   DATABASE_URL_UNPOOLED=… node scripts/new-owner.mjs name@company.com ["Full Name"]
//
// Gives the person the role "owner" (a new account, or their old one), ends all their sessions, takes away their second step, and
// prints a link that works once, for one hour. Everybody who sees the link can take over the account, so only the person gets it.
import { createHash, randomBytes } from "node:crypto";
import { connect, stop } from "./database.mjs";

const email = process.argv[2]?.trim().toLowerCase();
const name = process.argv[3]?.trim();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) stop('Whose account? node scripts/new-owner.mjs name@company.com "Full Name"');

const client = await connect();
try {
  await client.query("begin");
  const old = await client.query("select id from users where email = $1 and deleted_at is null for update", [email]);
  let id = old.rows[0]?.id;
  if (id)
    await client.query(
      `update users set role = 'owner', is_active = true, password_hash = null, mfa_secret = null, mfa_enabled_at = null, name = coalesce($2, name)
       where id = $1`,
      [id, name],
    );
  else {
    const made = await client.query("insert into users (email, name, role) values ($1, $2, 'owner') returning id", [email, name ?? email.split("@")[0]]);
    id = made.rows[0].id;
  }
  for (const table of ["sessions", "user_tokens", "recovery_codes"]) await client.query(`delete from ${table} where user_id = $1`, [id]);
  const token = randomBytes(32).toString("base64url");
  await client.query("insert into user_tokens (token_hash, user_id, purpose, expires_at) values ($1, $2, 'invite', now() + interval '1 hour')", [
    createHash("sha256").update(token).digest(),
    id,
  ]);
  await client.query(
    `insert into audit_log (user_id, author, area, event, text)
     values ($1, 'Developer', 'system', 'auth.owner_restored', 'Made a new link for an owner with the script for emergencies')`,
    [id],
  );
  await client.query("commit");
  console.log(`Open this after the address of the website, within one hour:\n\n/admin/welcome#${token}`);
} catch (error) {
  await client.query("rollback");
  console.error("Nothing was changed.", error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
