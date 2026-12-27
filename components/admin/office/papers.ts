import { newId, today } from "@/components/admin/ui";
import { isGstin, money, stateOf, totalsOf } from "@/lib/admin/money";
import type { Business, Client, Lead, Office, Paper, PaperItem } from "@/lib/admin/types";
import { clipsOf, daysOf, isTrialChoice, trialAskedFor, type Speed } from "@/lib/cms/pricing";
import type { Plan, Pricing, Trial } from "@/lib/cms/types";

export type Kind = Paper["kind"];
export const kinds = {
  quote: { name: "Quotation", one: "quotation", many: "quotations", path: "/admin/quotations", until: "Valid until" },
  invoice: { name: "Invoice", one: "invoice", many: "invoices", path: "/admin/invoices", until: "Due on" },
} as const;

export type PaperState = "draft" | "sent" | "expired" | "accepted" | "declined" | "partly" | "overdue" | "paid" | "cancelled";
export const stateNames: Record<PaperState, string> = {
  draft: "Draft",
  sent: "Sent",
  expired: "Expired",
  accepted: "Accepted",
  declined: "Declined",
  partly: "Partly paid",
  overdue: "Overdue",
  paid: "Paid",
  cancelled: "Cancelled",
};
export const stateTones: Record<PaperState, "plain" | "good" | "warn" | "bad" | "dark"> = {
  draft: "plain",
  sent: "dark",
  expired: "warn",
  accepted: "good",
  declined: "bad",
  partly: "warn",
  overdue: "bad",
  paid: "good",
  cancelled: "plain",
};

/** Paid and overdue are not kept anywhere: they follow from the payments and the date */
export function stateOfPaper(paper: Paper, business: Business): PaperState {
  if (paper.status !== "sent") return paper.status;
  const isLate = paper.until < today();
  if (paper.kind === "quote") return isLate ? "expired" : "sent";
  const { due, paid } = totalsOf(paper, business);
  if (!due) return "paid";
  return isLate ? "overdue" : paid ? "partly" : "sent";
}

/** Keeps our own details on a paper that leaves the house. A draft always shows the current ones. */
export const withBusiness = (paper: Paper, business: Business): Paper =>
  paper.status === "draft" ? { ...paper, business: undefined } : { ...paper, business: paper.business ?? business };

/** A date such as "2026-12-31" some days later */
export function addDays(date: string, days: number) {
  const next = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(next.getTime())) return date;
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

/** The financial year runs from April to March: "2026-27" */
export function financialYear(date: string) {
  const [year, month] = date.split("-").map(Number);
  const start = month >= 4 ? year : year - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
}

const startOfNumber = (kind: Kind, date: string, { invoicePrefix, quotePrefix }: Business) =>
  `${(kind === "invoice" ? invoicePrefix : quotePrefix).trim()}/${financialYear(date)}/`;

/** The counters as they are today: in April both start again */
export const inThisYear = (business: Business): Business => {
  const year = financialYear(today());
  return business.countersOf && business.countersOf < year
    ? { ...business, countersOf: year, nextInvoice: 1, nextQuote: 1 }
    : { ...business, countersOf: business.countersOf ?? year };
};
const counterOf = (kind: Kind) => (kind === "invoice" ? "nextInvoice" : "nextQuote");
/** How far a number has counted, 0 for one that was made up by hand */
const countOf = (number: string, start: string) =>
  number.startsWith(start) && /^\d{1,5}$/.test(number.slice(start.length)) ? Number(number.slice(start.length)) : 0;

/** The next free number, e.g. QUO/2026-27/003 */
export function nextNumber(kind: Kind, date: string, { business, papers }: Office) {
  const start = startOfNumber(kind, date, business);
  const taken = papers.filter((paper) => paper.kind === kind).map(({ number }) => countOf(number, start));
  const counters = inThisYear(business);
  // Papers of another year go on after the last one of that year
  let count = counters.countersOf === financialYear(date) ? Math.max(1, Math.round(counters[counterOf(kind)] || 1)) : Math.max(0, ...taken) + 1;
  while (taken.includes(count)) count++;
  return start + String(count).padStart(3, "0");
}

/** The counters after a paper with this number was saved */
export function counterAfter({ kind, number, date }: Paper, business: Business) {
  const counters = inThisYear(business);
  if (counters.countersOf !== financialYear(date)) return business;
  const key = counterOf(kind);
  return { ...counters, [key]: Math.max(counters[key], countOf(number, startOfNumber(kind, date, business)) + 1) };
}

export const emptyClient = (): Client => ({
  id: "",
  name: "",
  company: "",
  email: "",
  phone: "",
  gstin: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  notes: "",
  createdAt: "",
});
export const emptyItem = (): PaperItem => ({ id: newId(), description: "", detail: "", quantity: 1, rate: 0 });
export const isEmptyItem = ({ description, detail, rate }: PaperItem) => !description.trim() && !detail.trim() && !rate;

/** A plan from the pricing page as an item: quantity and rate give the price of a month */
export const planItem = ({ clips, days, prices }: Plan, speed: Speed, { speeds, facts }: Pricing): PaperItem => ({
  id: newId(),
  description: `${clips} clips a month, delivered within ${daysOf(days[speed])}`,
  detail: [`${speeds[speed]} delivery`, ...facts].join(". "),
  quantity: clips,
  rate: prices[speed],
});

/** The trial as an item. It has one price for all its clips. */
export const trialItem = ({ clips, price, days, facts }: Trial): PaperItem => ({
  id: newId(),
  description: `Trial with ${clipsOf(clips)}, delivered within ${daysOf(days)}`,
  detail: ["Paid once", ...facts].join(". "),
  quantity: 1,
  rate: price,
});

/** The plan or the trial that somebody chose in the form, which sends "100 clips" and "10 days, Standard" */
export function planOfLead({ clips, delivery }: Lead, pricing: Pricing) {
  if (isTrialChoice(clips)) return trialItem(trialAskedFor(clips, delivery.trim(), pricing.trial));
  const plan = pricing.plans.find((entry) => clips.trim() === `${entry.clips} clips` || clips.trim() === String(entry.clips));
  const speed: Speed = delivery.trim().toLowerCase().includes(pricing.speeds[1].toLowerCase()) ? 1 : 0;
  return plan && planItem(plan, speed, pricing);
}

/** An empty quotation or invoice of today */
export function newPaper(kind: Kind, office: Office): Paper {
  const { business } = office;
  const isInvoice = kind === "invoice";
  return {
    id: newId(),
    kind,
    number: nextNumber(kind, today(), office),
    client: emptyClient(),
    date: today(),
    until: today(isInvoice ? business.dueDays : business.quoteDays),
    items: [emptyItem()],
    discount: { type: "percent", value: 0 },
    taxRate: business.gstin ? business.taxRate : 0,
    status: "draft",
    payments: [],
    // The first note of older demos was wrong for the trial, which is paid once
    notes: isInvoice ? business.invoiceNotes : business.quoteNotes.replace(/^Prices are per month and in Indian rupees\.$/, "Prices are in Indian rupees."),
    terms: business.terms,
    createdAt: new Date().toISOString(),
  };
}

/** A new paper with the contents of another one. An invoice made from a quotation remembers it. */
export function paperFrom(source: Paper, kind: Kind, office: Office): Paper {
  const { client, items, discount, taxRate, notes, terms } = source;
  const first = newPaper(kind, office);
  return {
    ...first,
    client: office.clients.find(({ id }) => id === client.id) ?? client,
    items: items.map((item) => ({ ...item, id: newId() })),
    discount,
    // 0 % on a paper that went out with our GSTIN was chosen. Before the GSTIN there was nothing to choose.
    taxRate: !office.business.gstin ? 0 : taxRate || (source.business?.gstin ? 0 : first.taxRate),
    terms,
    ...(source.kind === kind ? { notes } : { quoteId: source.id }),
  };
}

export type Problems = { client?: string; number?: string; date?: string; until?: string; items?: string };
/** What has to be put right before a paper can be saved */
export function problemsOf(paper: Paper, { papers, business }: Office): Problems {
  const problems: Problems = {};
  const number = paper.number.trim();
  if (!paper.client.id) problems.client = "Choose a client, or add one.";
  if (!number) problems.number = "Every paper needs a number.";
  else if (papers.some((other) => other.id !== paper.id && other.kind === paper.kind && other.number.trim().toLowerCase() === number.toLowerCase()))
    problems.number = "This number is taken. Every number may be used only once.";
  else if (paper.kind === "invoice" && business.gstin && !/^[A-Za-z0-9/-]{1,16}$/.test(number))
    problems.number = "On a tax invoice: at most 16 letters, digits, slashes and hyphens.";
  if (!paper.date) problems.date = "Choose a date.";
  if (!paper.until) problems.until = "Choose a date.";
  else if (paper.until < paper.date) problems.until = "This is before the date of the paper.";
  if (paper.items.every(isEmptyItem)) problems.items = "Add at least one item.";
  else if (paper.items.some((item) => !isEmptyItem(item) && !item.description.trim())) problems.items = "Every item needs a description.";
  return problems;
}

/** What a client needs to know from us before they can pay or book the paper */
export function missingIn(current: Business, { kind, taxRate, business = current }: Pick<Paper, "kind" | "taxRate" | "business">) {
  const missing: string[] = [];
  if (!business.address.trim()) missing.push("your address");
  if (business.gstin && !stateOf(business)) missing.push("your state");
  if (business.gstin && !business.taxRate && !taxRate) missing.push("the GST rate");
  if (business.gstin && !business.sac.trim()) missing.push("the SAC");
  if (kind === "invoice" && !business.upiId.trim() && !(business.accountNumber.trim() && business.ifsc.trim())) missing.push("a bank account or UPI ID");
  return missing;
}

/** Why a GSTIN cannot be right, or nothing */
export function gstinProblem({ gstin, state }: Pick<Client, "gstin" | "state">) {
  if (!gstin) return undefined;
  if (!isGstin(gstin)) return "This GSTIN has a typing error. Compare it character by character.";
  const own = stateOf({ gstin, state: "" });
  return state && own && own !== stateOf({ gstin: "", state }) ? `This GSTIN belongs to ${own}, not to ${state}.` : undefined;
}

const longDate = (date: string) => new Date(`${date}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
/** "27 Dec 2026". The time makes sure that it is the same day in every time zone. */
export const shortDate = (date: string) =>
  date ? new Date(`${date.slice(0, 10)}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

/** The message that goes with a paper. WhatsApp can only take over text. */
export function messageFor(paper: Paper, business: Business) {
  const { total, paid, due } = totalsOf(paper, business);
  const hello = `Hi ${paper.client.name || paper.client.company},`;
  const from = business.legalName;
  if (paper.kind === "quote")
    return [
      hello,
      "",
      `here is our quotation ${paper.number}.`,
      `Amount: ${money(total)}`,
      `Valid until: ${longDate(paper.until)}`,
      "",
      "Tell us if you have a question.",
      from,
    ].join("\n");
  const isLate = stateOfPaper(paper, business) === "overdue";
  return [
    hello,
    "",
    isLate
      ? `a short reminder: our invoice ${paper.number} was due on ${longDate(paper.until)}.`
      : `here is our invoice ${paper.number} of ${longDate(paper.date)}.`,
    `Amount: ${money(total)}`,
    ...(paid ? [`Paid: ${money(paid)}`, `Still open: ${money(due)}`] : []),
    ...(due && !isLate ? [`Please pay by: ${longDate(paper.until)}`] : []),
    ...(due && business.upiId ? [`UPI ID: ${business.upiId}`] : []),
    "",
    "Thank you.",
    from,
  ].join("\n");
}
