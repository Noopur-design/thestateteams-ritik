import { randomUUID } from "node:crypto";
import { GET as getAudit } from "@/app/api/v1/audit-log/route";
import { GET as getBusiness } from "@/app/api/v1/business/route";
import { POST } from "@/app/api/v1/changes/route";
import { GET as getClients } from "@/app/api/v1/clients/route";
import { GET as getEnquiries } from "@/app/api/v1/enquiries/route";
import { GET as getPapers } from "@/app/api/v1/papers/route";
import { GET as getSite } from "@/app/api/v1/site/route";
import { GET as getVersions } from "@/app/api/v1/versions/route";
import { call, db, sql } from "../helpers";

export const routes = {
  site: getSite,
  versions: getVersions,
  clients: getClients,
  enquiries: getEnquiries,
  papers: getPapers,
  business: getBusiness,
  "audit-log": getAudit,
  changes: POST,
};

/** Sends changes like the panel does */
export const change = (cookie: string, operations: object[], versions: Record<string, number> = {}, headers?: Record<string, string>) =>
  call(POST, { method: "POST", cookie, headers, body: { operations: operations.map((operation) => ({ note: "Test", ...operation })), versions } });
export const read = (route: Exclude<keyof typeof routes, "changes">, cookie: string, query = "") =>
  call(routes[route], { cookie, path: `/api/v1/${route}${query}` });

/** The audit log stays, because nobody can delete it */
export const empty = () =>
  db.transaction(async (now) => {
    for (const table of [sql`site_parts`, sql`site_versions`, sql`business`, sql`leads`, sql`papers`, sql`clients`]) await now.run(sql`delete from ${table}`);
  });

const person = { name: "A Person", company: "A Company", email: "", phone: "", gstin: "", address: "", city: "", state: "", pincode: "", notes: "" };
export const client = (part = {}) => ({ id: randomUUID() as string, ...person, ...part });
export const enquiry = (part = {}) => ({
  ...{ id: randomUUID() as string, name: "Somebody", contact: "", records: "", clips: "", delivery: "", message: "", status: "new", source: "WhatsApp" },
  notes: "",
  ...part,
});
export const paper = (part = {}) => ({
  id: randomUUID() as string,
  kind: "invoice",
  number: `TEST-${randomUUID().slice(0, 8)}`,
  client: { ...client(), createdAt: "" },
  date: "2026-12-01",
  until: "2026-12-08",
  items: [{ id: "item-1", description: "Clips", detail: "", quantity: 10.125, rate: 349.5 }],
  discount: { type: "percent", value: 0 },
  taxRate: 0,
  status: "draft",
  payments: [],
  notes: "",
  terms: "",
  ...part,
});
