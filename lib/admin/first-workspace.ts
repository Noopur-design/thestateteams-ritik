import { site } from "@/content/site";
import type { Business, Client, Lead, Office, Paper, TeamMember, Workspace } from "./types";

/** A day before or after today, as "2026-12-27" */
const inDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const client = (id: string, name: string, company: string, city: string, state: string): Client => ({
  id,
  name,
  company,
  email: `${id}@example.com`,
  phone: "+91 00000 00000",
  gstin: "",
  address: "1 Example Road",
  city,
  state,
  pincode: "000000",
  notes: "",
  createdAt: inDays(-40),
  isExample: true,
});
const studio = client("studio", "Example Person", "Example Podcast Studio", "New Delhi", "Delhi");
const school = client("school", "Sample Person", "Sample Online School", "Mumbai", "Maharashtra");

const lead = (id: string, name: string, records: string, clips: string, status: Lead["status"], days: number, message: string): Lead => ({
  id,
  name,
  contact: "+91 00000 00000",
  records,
  clips,
  delivery: "",
  message,
  status,
  source: "Website form",
  notes: "",
  createdAt: new Date(Date.now() - days * 864e5).toISOString(),
  isExample: true,
});

const paper = (
  kind: Paper["kind"],
  number: string,
  to: Client,
  date: number,
  until: number,
  clips: number,
  rate: number,
  status: Paper["status"],
  paid = 0,
): Paper => ({
  id: `example-${number}`,
  kind,
  number,
  client: to,
  date: inDays(date),
  until: inDays(until),
  items: [
    {
      id: `${number}-1`,
      description: `${clips} vertical clips`,
      detail: "Moment selection, cutting and vertical framing, delivered in batches",
      quantity: clips,
      rate,
    },
  ],
  discount: { type: "percent", value: 0 },
  taxRate: 0,
  status,
  payments: paid ? [{ id: `${number}-p`, date: inDays(date + 3), amount: paid, method: "UPI", reference: "Example" }] : [],
  notes: "",
  terms: "",
  createdAt: inDays(date),
  isExample: true,
});

/** Our own details before somebody fills them in */
export const firstBusiness = (): Business => ({
  legalName: site.name,
  address: "",
  city: "",
  state: "",
  pincode: "",
  email: "",
  phone: site.contact.phone,
  gstin: "",
  pan: "",
  sac: "",
  bankName: "",
  accountName: "",
  accountNumber: "",
  ifsc: "",
  upiId: "",
  signatory: "",
  invoicePrefix: "INV",
  quotePrefix: "QUO",
  nextInvoice: 1,
  nextQuote: 1,
  taxRate: 0,
  dueDays: 7,
  quoteDays: 15,
  invoiceNotes: "Thank you for working with us.",
  quoteNotes: "Prices are in Indian rupees.",
  terms: "One revision round is included for each batch. Extra work is agreed in writing before it starts.",
});

/** Example entries, so that every list has something to try. All of them are marked, and can be removed with one button. */
export const firstOffice = (): Office => ({
  // After the examples
  business: { ...firstBusiness(), nextInvoice: 3, nextQuote: 3 },
  clients: [studio, school],
  leads: [
    lead("lead-1", "Example: a podcast host", "Podcasts", "100 clips", "new", 0, "We publish one episode a week and want to post every day."),
    lead("lead-2", "Example: a gaming channel", "Gaming", "300 clips", "talking", 2, "Long streams, mostly at night."),
    lead("lead-3", "Example: a coaching business", "Lessons", "200 clips", "quoted", 5, ""),
  ],
  papers: [
    paper("quote", "QUO-001", studio, -20, -5, 100, 349, "accepted"),
    paper("quote", "QUO-002", school, -3, 12, 200, 329, "sent"),
    paper("invoice", "INV-001", studio, -18, -11, 100, 349, "sent", 34900),
    paper("invoice", "INV-002", school, -12, -5, 200, 329, "sent"),
  ],
});

const team: TeamMember[] = [
  { id: "demo", name: "Demo account", email: "demo@example.com", role: "owner", isActive: true },
  { id: "team-1", name: "Example editor", email: "editor@example.com", role: "editor", isActive: true, isExample: true },
  { id: "team-2", name: "Example accountant", email: "accounts@example.com", role: "accounts", isActive: false, isExample: true },
];

export const firstWorkspace = (): Workspace => ({
  format: 1,
  draft: {},
  live: {},
  versions: [],
  office: firstOffice(),
  team,
  log: [{ id: "first", at: new Date().toISOString(), by: "Demo account", text: "Opened the demo for the first time" }],
});
