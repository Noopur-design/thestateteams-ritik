import type { SiteDoc } from "@/lib/cms/types";

/** Who does business: printed on quotations and invoices */
export type Business = {
  legalName: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  email: string;
  phone: string;
  /** Without a GSTIN no tax is added, and the paper is called "Invoice" instead of "Tax Invoice" */
  gstin: string;
  pan: string;
  /** SAC, the code of the service */
  sac: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  ifsc: string;
  upiId: string;
  signatory: string;
  invoicePrefix: string;
  quotePrefix: string;
  /** The financial year that the two counters below belong to, "2026-27". They start again in April. */
  countersOf?: string;
  nextInvoice: number;
  nextQuote: number;
  /** Percent */
  taxRate: number;
  dueDays: number;
  quoteDays: number;
  invoiceNotes: string;
  quoteNotes: string;
  terms: string;
};

export type Client = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  gstin: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
  createdAt: string;
  isExample?: boolean;
};

export type LeadStatus = "new" | "talking" | "quoted" | "won" | "lost";
export type Lead = {
  id: string;
  name: string;
  contact: string;
  records: string;
  clips: string;
  delivery: string;
  message: string;
  status: LeadStatus;
  /** Where it came from: the form, WhatsApp, a call … */
  source: string;
  notes: string;
  /** The client that was made from it */
  clientId?: string;
  /** A day to get back to them, "2026-12-31" */
  followUp?: string;
  createdAt: string;
  isExample?: boolean;
};

export type PaperItem = { id: string; description: string; detail: string; quantity: number; rate: number };
export type Payment = { id: string; date: string; amount: number; method: string; reference: string };

/** A quotation or an invoice */
export type Paper = {
  id: string;
  kind: "quote" | "invoice";
  number: string;
  /** The client as they were on that day, so that later changes do not alter old papers */
  client: Client;
  date: string;
  /** Due date of an invoice, last day of a quotation */
  until: string;
  items: PaperItem[];
  discount: { type: "percent" | "amount"; value: number };
  taxRate: number;
  /** Quotes: draft, sent, accepted, declined. Invoices: draft, sent, cancelled; paid and overdue follow from the payments and the date. */
  status: "draft" | "sent" | "accepted" | "declined" | "cancelled";
  payments: Payment[];
  notes: string;
  terms: string;
  /** Our own details on the day it was sent, so that later changes in the settings do not alter it */
  business?: Business;
  /** The quotation that an invoice was made from */
  quoteId?: string;
  createdAt: string;
  isExample?: boolean;
};

export type Office = { business: Business; clients: Client[]; leads: Lead[]; papers: Paper[] };

export type Role = "owner" | "editor" | "accounts" | "viewer";
export type TeamMember = { id: string; name: string; email: string; role: Role; isActive: boolean; isExample?: boolean };

/** Who has the panel open. The demo has no accounts, only a role that was chosen. */
export type Account = { mode: "demo" | "live"; id: string; name: string; email: string; role: Role };

/** The parts of the panel. Each role may open some of them. */
export type Area = "site" | "office" | "system";
export type LogEntry = { id: string; at: string; by: string; text: string; /** What was changed */ area?: Area };
export type Version = { id: string; at: string; by: string; note: string; changes: Partial<SiteDoc>; /** Only a switch was turned */ isSwitch?: boolean };

/** Everything the panel keeps */
export type Workspace = {
  format: 1;
  /** Changes to the site that only the preview shows */
  draft: Partial<SiteDoc>;
  /** Changes that are on the site */
  live: Partial<SiteDoc>;
  versions: Version[];
  office: Office;
  team: TeamMember[];
  log: LogEntry[];
};
