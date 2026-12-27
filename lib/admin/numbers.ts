import type { Business, Office, Paper } from "./types";

/* The numbers of quotations and invoices. The panel proposes them, and the server counts on when a paper is saved. */

type Kind = Paper["kind"];

/** Today in India, where the financial year is counted */
const indianDay = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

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
  const year = financialYear(indianDay());
  return business.countersOf && business.countersOf < year
    ? { ...business, countersOf: year, nextInvoice: 1, nextQuote: 1 }
    : { ...business, countersOf: business.countersOf ?? year };
};
const counterOf = (kind: Kind) => (kind === "invoice" ? "nextInvoice" : "nextQuote");
/** How far a number has counted, 0 for one that was made up by hand */
const countOf = (number: string, start: string) =>
  number.startsWith(start) && /^\d{1,5}$/.test(number.slice(start.length)) ? Number(number.slice(start.length)) : 0;

/** The next free number, e.g. QUO/2026-27/003 */
export function nextNumber(kind: Kind, date: string, { business, papers }: Pick<Office, "business" | "papers">) {
  const start = startOfNumber(kind, date, business);
  const taken = papers.filter((paper) => paper.kind === kind).map(({ number }) => countOf(number, start));
  const counters = inThisYear(business);
  // Papers of another year go on after the last one of that year
  let count = counters.countersOf === financialYear(date) ? Math.max(1, Math.round(counters[counterOf(kind)] || 1)) : Math.max(0, ...taken) + 1;
  while (taken.includes(count)) count++;
  return start + String(count).padStart(3, "0");
}

/** The counters after a paper with this number was saved */
export function counterAfter({ kind, number, date }: Pick<Paper, "kind" | "number" | "date">, business: Business): Business {
  const counters = inThisYear(business);
  if (counters.countersOf !== financialYear(date)) return business;
  const key = counterOf(kind);
  return { ...counters, [key]: Math.max(counters[key], countOf(number, startOfNumber(kind, date, business)) + 1) };
}
