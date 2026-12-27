// Fills the database on this computer with examples, and with one account for each role. Never works on another computer.
import { randomUUID } from "node:crypto";
import { hash } from "@node-rs/argon2";
import { connect, isLocal, stop, url } from "./database.mjs";

const PASSWORD = "local-password-2026";

if (!url) stop("DATABASE_URL_UNPOOLED is missing.");
if (!isLocal(url) || process.env.VERCEL || process.env.NODE_ENV === "production") stop("This only works for a database on your own computer.");

const client = await connect();
const add = (table, row) => {
  const names = Object.keys(row);
  const places = names.map((_, i) => `$${i + 1}`);
  return client.query(`insert into ${table} (${names.join(", ")}) values (${places.join(", ")}) on conflict do nothing`, Object.values(row));
};
const inDays = (days) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);
/** April to March: "2026-27" */
const yearOf = (date) => {
  const [year, month] = date.split("-").map(Number);
  const start = month >= 4 ? year : year - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
};

await client.query("begin");
const password = await hash(PASSWORD, { memoryCost: 19_456, timeCost: 2, parallelism: 1 });
for (const role of ["owner", "editor", "accounts", "viewer"])
  await add("users", { email: `${role}@example.com`, name: `Example ${role}`, role, password_hash: password, password_changed_at: new Date() });

const example = { phone: "+91 00000 00000", address: "1 Example Road" };
const people = [
  { ...example, id: "example-studio", name: "Example Person", company: "Example Podcast Studio", city: "New Delhi", state: "Delhi" },
  { ...example, id: "example-school", name: "Sample Person", company: "Sample Online School", city: "Mumbai", state: "Maharashtra" },
];
for (const person of people) await add("clients", { ...person, email: `${person.id}@example.com` });

const leads = [
  ["Example: a podcast host", "Podcasts", "100 clips", "new"],
  ["Example: a gaming channel", "Gaming", "300 clips", "talking"],
  ["Example: a coaching business", "Lessons", "200 clips", "quoted"],
];
for (const [i, [name, records, clips, status]] of leads.entries())
  await add("leads", {
    id: `example-lead-${i + 1}`,
    name,
    contact: example.phone,
    records,
    clips,
    status,
    source: "Website form",
    submission_id: randomUUID(),
  });

const papers = [
  { kind: "quote", person: people[0], count: 1, from: -20, until: -5, clips: 100, rate: 349, status: "accepted" },
  { kind: "quote", person: people[1], count: 2, from: -3, until: 12, clips: 200, rate: 329, status: "sent" },
  { kind: "invoice", person: people[0], count: 1, from: -18, until: -11, clips: 100, rate: 349, status: "sent", paid: 34_900 },
  { kind: "invoice", person: people[1], count: 2, from: -12, until: 5, clips: 200, rate: 329, status: "sent" },
];
for (const { kind, person, count, from, until, clips, rate, status, paid } of papers) {
  const id = `example-${kind}-${count}`;
  const { rowCount } = await add("papers", {
    id,
    kind,
    number: `${kind === "quote" ? "QUO" : "INV"}/${yearOf(inDays(from))}/${String(count).padStart(3, "0")}`,
    status,
    client_id: person.id,
    client: JSON.stringify({ ...person, email: `${person.id}@example.com`, gstin: "", pincode: "", notes: "", createdAt: new Date().toISOString() }),
    date: inDays(from),
    until: inDays(until),
    discount_type: "percent",
    discount_value: 0,
    tax_rate: 0,
  });
  if (!rowCount) continue;
  await add("paper_items", { paper_id: id, id: "1", position: 0, description: `${clips} vertical clips`, quantity: clips, rate });
  if (paid) await add("payments", { paper_id: id, id: "1", date: inDays(from + 3), amount: paid, method: "UPI", reference: "Example" });
}
await client.query("commit");
await client.end();
console.log(`There are examples now, and four accounts: owner, editor, accounts and viewer @example.com. The password of each is ${PASSWORD}`);
