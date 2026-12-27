// Encrypts everything with a new APP_SECRET that was encrypted with the old one, see docs/runbooks.md. The website needs both
// while this runs. Afterwards APP_SECRET_PREVIOUS can be removed. Nobody is logged out. Can run twice.
//
//   DATABASE_URL_UNPOOLED=… APP_SECRET=<new> APP_SECRET_PREVIOUS=<old> node scripts/replace-secret.mjs
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import { connect, stop } from "./database.mjs";

const { APP_SECRET, APP_SECRET_PREVIOUS } = process.env;
for (const secret of [APP_SECRET, APP_SECRET_PREVIOUS])
  if (!secret || secret.trim().length < 32) stop("APP_SECRET and APP_SECRET_PREVIOUS are needed, each with at least 32 characters.");

/* The same as in lib/server/crypto.ts, which Node.js cannot load by itself. tests/scripts/scripts.test.ts checks that both agree. */
const PREFIX = "enc:1:";
const keyFrom = (secret) => Buffer.from(hkdfSync("sha256", secret.trim(), "clipbomber", "fields", 32));
const [newKey, oldKey] = [APP_SECRET, APP_SECRET_PREVIOUS].map(keyFrom);
function encrypt(text, context) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", newKey, iv).setAAD(Buffer.from(context));
  const data = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}
function decrypt(value, context, key) {
  const bytes = Buffer.from(value.slice(PREFIX.length), "base64url");
  const decipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0, 12)).setAAD(Buffer.from(context));
  decipher.setAuthTag(bytes.subarray(12, 28));
  return Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString("utf8");
}

let count = 0;
/** The value with the new key. One that has it already stays as it is. */
function renew(value, context) {
  if (!value?.startsWith(PREFIX)) return value;
  try {
    decrypt(value, context, newKey);
    return value;
  } catch {
    count++;
    return encrypt(decrypt(value, context, oldKey), context);
  }
}
const renewDetails = (details, place) => ({
  ...details,
  accountNumber: renew(details.accountNumber, `${place}:accountNumber`),
  pan: renew(details.pan, `${place}:pan`),
});

const client = await connect();
try {
  await client.query("begin");
  const users = await client.query("select id, mfa_secret from users where mfa_secret is not null for update");
  for (const { id, mfa_secret } of users.rows) await client.query("update users set mfa_secret = $2 where id = $1", [id, renew(mfa_secret, `mfa:${id}`)]);

  const business = await client.query("select id, details from business for update");
  for (const { id, details } of business.rows)
    await client.query("update business set details = $2 where id = $1", [id, JSON.stringify(renewDetails(details, "business"))]);

  const papers = await client.query("select id, business from papers where business is not null for update");
  for (const { id, business } of papers.rows)
    await client.query("update papers set business = $2 where id = $1", [id, JSON.stringify(renewDetails(business, `paper:${id}`))]);

  const jobs = await client.query("select id, payload from jobs where status <> 'done' for update");
  for (const { id, payload } of jobs.rows)
    await client.query("update jobs set payload = $2 where id = $1", [id, JSON.stringify({ ...payload, data: renew(payload.data, "job") })]);
  await client.query("commit");
  console.log(`Encrypted ${count} values with the new APP_SECRET. APP_SECRET_PREVIOUS is needed only for older backups now.`);
} catch (error) {
  await client.query("rollback");
  // The library only says "unable to authenticate data"
  console.error("Nothing was changed. Is APP_SECRET_PREVIOUS the one that was used before?", error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
