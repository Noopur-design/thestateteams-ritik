import { execFile, execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { afterAll, afterEach, expect, test, vi } from "vitest";
import { POST as openLink } from "@/app/api/v1/auth/link/route";
import { audit } from "@/lib/server/audit";
import { decrypt, encrypt } from "@/lib/server/crypto";
import { call, closeDb, db, login, sql } from "../helpers";

const folder = mkdtempSync(path.join(tmpdir(), "clipbomber-test-"));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
afterAll(async () => {
  await closeDb();
  rmSync(folder, { recursive: true, force: true });
});

/** Runs one of the scripts on the database of the tests, and returns everything it says */
async function run(script: string, args: string[] = [], env: Record<string, string> = {}) {
  const settings = { ...process.env, DATABASE_URL_UNPOOLED: process.env.DATABASE_URL, NODE_ENV: "test", ...env } as NodeJS.ProcessEnv;
  try {
    const { stdout, stderr } = await promisify(execFile)("node", [`scripts/${script}`, ...args], { env: settings });
    return { isDone: true, text: stdout + stderr };
  } catch (error) {
    const { stdout, stderr } = error as { stdout: string; stderr: string };
    return { isDone: false, text: stdout + stderr };
  }
}

// On GitHub it has to be there. On a computer without PostgreSQL the other tests are still worth something.
const canDump = !!process.env.CI || spawnSync("pg_dump", ["--version"]).status === 0;
const BACKUP_PASSPHRASE = "a passphrase only for tests";

test.runIf(canDump)("a backup is encrypted, and can be restored", async () => {
  const { id } = await login("editor");
  await db.run(sql`insert into clients (id, name, email) values ('backup-1', 'Somebody Personal', 'personal@example.com')`);
  await audit(db, { area: "office", event: "client.save", text: "Added a client" });
  const file = path.join(folder, "backup.dump.enc");

  expect((await run("backup.mjs", [file], { BACKUP_PASSPHRASE: "short" })).isDone).toBe(false);
  expect(await run("backup.mjs", [file], { BACKUP_PASSPHRASE })).toMatchObject({ isDone: true, text: expect.stringMatching(/^Saved \d+ rows/) });
  expect(statSync(file).mode & 0o077).toBe(0);
  expect(readFileSync(file).includes("personal@example.com")).toBe(false);

  await db.run(sql`delete from clients where id = 'backup-1'`);
  // Nothing is touched before everything was checked
  expect((await run("restore.mjs", [file], { BACKUP_PASSPHRASE })).text).toContain("has");
  expect((await run("restore.mjs", [file, "--force"], { BACKUP_PASSPHRASE: "another passphrase" })).text).toContain("The passphrase is wrong");
  const damaged = path.join(folder, "damaged.dump.enc");
  const bytes = readFileSync(file);
  bytes[bytes.length >> 1] ^= 1;
  writeFileSync(damaged, bytes);
  expect((await run("restore.mjs", [damaged, "--force"], { BACKUP_PASSPHRASE })).text).toContain("the file is damaged");
  expect(await db.first(sql`select 1 from users where id = ${id}`)).toBeDefined();
  expect(await db.first(sql`select 1 from clients where id = 'backup-1'`)).toBeUndefined();

  expect(await run("restore.mjs", [file, "--force"], { BACKUP_PASSPHRASE })).toMatchObject({ isDone: true, text: expect.stringContaining("are the same") });
  expect(await db.first(sql`select name from clients where id = 'backup-1'`)).toEqual({ name: "Somebody Personal" });
  // Somebody who was logged in on the day of the backup has to log in again
  expect(await db.rows(sql`select 1 from sessions`)).toEqual([]);
  // The rules came back as well
  await expect(db.run(sql`update audit_log set text = 'something else'`)).rejects.toThrow("cannot be changed");
});

test("the scripts for local work refuse every other database", async () => {
  const DATABASE_URL_UNPOOLED = "postgres://somebody:local-owner@database.example.com/clipbomber";
  for (const script of ["seed.mjs", "reset.mjs"]) {
    expect(await run(script, [], { DATABASE_URL_UNPOOLED })).toMatchObject({ isDone: false, text: expect.stringContaining("your own computer") });
    expect((await run(script, [], { VERCEL: "1" })).isDone).toBe(false);
  }
});

test("a database for local work can be filled with examples, twice, and emptied", async () => {
  expect((await run("seed.mjs")).isDone).toBe(true);
  expect((await run("seed.mjs")).isDone).toBe(true);
  expect(await db.first(sql`select count(*) as papers from papers where id like 'example-%'`)).toEqual({ papers: 4 });
  expect((await run("reset.mjs")).isDone).toBe(true);
  expect(await db.first(sql`select count(*) as people from users`)).toEqual({ people: 0 });
});

test("an owner who has lost everything gets a link that works once", async () => {
  const { id, email, sessionId } = await login("owner");
  const { isDone, text } = await run("new-owner.mjs", [email.toUpperCase()]);
  expect(isDone).toBe(true);
  expect(await db.first(sql`select 1 from sessions where id = ${sessionId}`)).toBeUndefined();
  expect(await db.first(sql`select mfa_enabled_at, password_hash from users where id = ${id}`)).toEqual({ mfa_enabled_at: null, password_hash: null });

  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("")),
  );
  const body = { token: text.split("/admin/welcome#")[1].trim(), password: "eleven green kettles whistle" };
  const { status, headers } = await call(openLink, { method: "POST", body });
  expect(status).toBeLessThan(300);
  expect(headers.get("set-cookie")).toContain("__Host-clipbomber=");
  expect((await call(openLink, { method: "POST", body })).status).toBe(410);
});

test("after a new APP_SECRET everything can be read without the old one", async () => {
  const [old, next] = [process.env.APP_SECRET!, "another-one-for-tests-0123456789-0123456789"];
  const { id } = await login("owner");
  await db.run(sql`update users set mfa_secret = ${encrypt("SECRET", `mfa:${id}`)} where id = ${id}`);
  await db.run(sql`
    insert into business (details) values (${JSON.stringify({ legalName: "Example", accountNumber: encrypt("123", "business:accountNumber"), pan: "" })})
    on conflict (id) do update set details = excluded.details`);
  const paper = { accountNumber: encrypt("456", "paper:secret-1:accountNumber"), pan: encrypt("PAN", "paper:secret-1:pan") };
  await db.run(sql`
    insert into papers (id, kind, number, status, client, date, until, discount_type, discount_value, tax_rate, business)
    values ('secret-1', 'invoice', 'SECRET-1', 'sent', '{}', '2026-12-01', '2026-12-08', 'percent', 0, 0, ${JSON.stringify(paper)})`);
  await db.run(sql`insert into jobs (kind, payload) values ('email', ${JSON.stringify({ data: encrypt("{}", "job") })})`);

  const wrong = await run("replace-secret.mjs", [], { APP_SECRET: next, APP_SECRET_PREVIOUS: "not-the-old-one-for-tests-0123456789" });
  expect(wrong).toMatchObject({ isDone: false, text: expect.stringContaining("Nothing was changed") });
  const names = { APP_SECRET: next, APP_SECRET_PREVIOUS: old };
  expect((await run("replace-secret.mjs", [], names)).text).toContain("Encrypted 5 values");
  expect((await run("replace-secret.mjs", [], names)).text).toContain("Encrypted 0 values");

  vi.stubEnv("APP_SECRET", next);
  const user = await db.first<{ mfa_secret: string }>(sql`select mfa_secret from users where id = ${id}`);
  expect(decrypt(user!.mfa_secret, `mfa:${id}`)).toBe("SECRET");
  const business = await db.first<{ details: Record<string, string> }>(sql`select details from business`);
  expect(business!.details).toMatchObject({ legalName: "Example", pan: "" });
  expect(decrypt(business!.details.accountNumber, "business:accountNumber")).toBe("123");
  const sent = await db.first<{ business: Record<string, string> }>(sql`select business from papers where id = 'secret-1'`);
  expect(decrypt(sent!.business.accountNumber, "paper:secret-1:accountNumber")).toBe("456");
  expect(decrypt(sent!.business.pan, "paper:secret-1:pan")).toBe("PAN");
  const job = await db.first<{ payload: { data: string } }>(sql`select payload from jobs where status = 'waiting'`);
  expect(decrypt(job!.payload.data, "job")).toBe("{}");
});

test("a commit with a secret in it is refused, and the secret is not printed", () => {
  const place = mkdtempSync(path.join(folder, "git-"));
  const script = path.resolve("scripts/find-secrets.mjs");
  const git = (...args: string[]) => execFileSync("git", args, { cwd: place, stdio: "pipe" });
  const scan = (name: string, text: string) => {
    writeFileSync(path.join(place, name), text);
    git("add", "--force", name);
    const { status, stderr } = spawnSync("node", [script, "--staged"], { cwd: place, encoding: "utf8" });
    git("rm", "--cached", "--quiet", name);
    return { isRefused: status !== 0, stderr };
  };
  git("init", "--quiet");
  // In pieces, or this file would be refused itself
  const secret = ["vercel", "blob", "rw", "abcdefghijklmnopqrstuvwxyz"].join("_");
  const found = scan("settings.ts", `const token = "${secret}";\n`);
  expect(found).toMatchObject({ isRefused: true, stderr: expect.stringContaining("settings.ts:1") });
  expect(found.stderr).not.toContain(secret);
  const address = ["postgres:", "", "owner:s3cret-word@database.example.com", "clipbomber"].join("/");
  expect(scan("address.ts", `"${address}"\n`).isRefused).toBe(true);
  expect(scan(".env.local", "ANYTHING=1\n").isRefused).toBe(true);
  expect(scan("fine.ts", `"postgres://clipbomber_owner:local-owner@localhost:5432/clipbomber"\n`).isRefused).toBe(false);
});
