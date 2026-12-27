import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  addDays,
  gstinProblem,
  messageFor,
  missingIn,
  newPaper,
  paperFrom,
  planOfLead,
  problemsOf,
  stateOfPaper,
  withBusiness,
} from "@/components/admin/office/papers";
import { firstOffice } from "@/lib/admin/first-workspace";
import { counterAfter, financialYear, inThisYear, nextNumber } from "@/lib/admin/numbers";
import type { Lead, Office, Paper } from "@/lib/admin/types";
import { pricing } from "@/content/pricing";
import { trialChoice, trialDelivery } from "@/lib/cms/pricing";

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-27T10:00:00+05:30"), toFake: ["Date"] });
});
afterEach(() => {
  vi.useRealTimers();
});

const office = (changes: Partial<Office> = {}): Office => ({ ...firstOffice(), papers: [], ...changes });
const invoice = (changes: Partial<Paper> = {}): Paper => {
  const all = office();
  return {
    ...newPaper("invoice", all),
    client: all.clients[0],
    items: [{ id: "1", description: "Clips", detail: "", quantity: 100, rate: 349 }],
    status: "sent",
    ...changes,
  };
};

test("the financial year starts in April", () => {
  expect(["2026-03-31", "2026-04-01", "2026-12-27", "2099-04-01"].map(financialYear)).toEqual(["2025-26", "2026-27", "2026-27", "2099-00"]);
});

test("days are counted over the end of a month and a year", () => {
  expect([addDays("2026-12-27", 7), addDays("2028-02-28", 1), addDays("2026-03-01", -1), addDays("nonsense", 1)]).toEqual([
    "2027-01-03",
    "2028-02-29",
    "2026-02-28",
    "nonsense",
  ]);
});

test("no number is given out twice", () => {
  const { business } = office();
  const start = { ...business, countersOf: "2026-27", nextInvoice: 2 };
  const taken = (number: string) => invoice({ number });
  expect(nextNumber("invoice", "2026-12-27", { business: start, papers: [] })).toBe("INV/2026-27/002");
  const papers = [taken("INV/2026-27/002"), taken("INV/2026-27/003")];
  expect(nextNumber("invoice", "2026-12-27", { business: start, papers })).toBe("INV/2026-27/004");
  // Quotations have numbers of their own
  expect(nextNumber("quote", "2026-12-27", { business: { ...start, nextQuote: 1 }, papers })).toBe("QUO/2026-27/001");
  // A paper of the last year goes on after the last one of that year
  expect(nextNumber("invoice", "2026-03-31", { business: start, papers: [taken("INV/2025-26/007")] })).toBe("INV/2025-26/008");
});

test("the counters go on after a paper, and start again in April", () => {
  const business = { ...office().business, countersOf: "2026-27", nextInvoice: 5, nextQuote: 9 };
  expect(counterAfter(invoice({ number: "INV/2026-27/007" }), business).nextInvoice).toBe(8);
  expect(counterAfter(invoice({ number: "INV/2026-27/001" }), business).nextInvoice).toBe(5);
  expect(counterAfter(invoice({ number: "written-by-hand" }), business).nextInvoice).toBe(5);
  vi.setSystemTime(new Date("2027-04-01T10:00:00+05:30"));
  expect(inThisYear(business)).toMatchObject({ countersOf: "2027-28", nextInvoice: 1, nextQuote: 1 });
});

test("paid and overdue follow from the payments and the date", () => {
  const { business } = office();
  const state = (changes: Partial<Paper>) => stateOfPaper(invoice(changes), business);
  const paid = (amount: number) => [{ id: "1", date: "2026-12-20", amount, method: "UPI", reference: "" }];
  expect(state({ status: "draft" })).toBe("draft");
  expect(state({ until: "2026-12-27" })).toBe("sent");
  expect(state({ until: "2026-12-26" })).toBe("overdue");
  expect(state({ until: "2026-12-31", payments: paid(100) })).toBe("partly");
  expect(state({ until: "2026-12-26", payments: paid(34_900) })).toBe("paid");
  expect(state({ kind: "quote", until: "2026-12-26" })).toBe("expired");
  expect(state({ status: "cancelled", until: "2026-12-26" })).toBe("cancelled");
});

test("a sent paper keeps our details of that day, and a draft follows the current ones", () => {
  const old = { ...office().business, legalName: "Old name" };
  const now = { ...old, legalName: "New name" };
  const sent = withBusiness(invoice(), old);
  expect(withBusiness(sent, now).business?.legalName).toBe("Old name");
  expect(withBusiness({ ...sent, status: "draft" }, now).business).toBeUndefined();
});

test("an invoice made from a quotation takes its contents and remembers it", () => {
  const all = office();
  const quote = invoice({ kind: "quote", id: "quote-1", discount: { type: "amount", value: 500 }, payments: [] });
  const made = paperFrom(quote, "invoice", all);
  expect(made).toMatchObject({ kind: "invoice", quoteId: "quote-1", status: "draft", discount: { type: "amount", value: 500 } });
  expect(made.id).not.toBe(quote.id);
  expect(made.items[0].id).not.toBe(quote.items[0].id);
  expect(made.items[0]).toMatchObject({ quantity: 100, rate: 349 });
});

test("a paper that is not complete cannot be saved", () => {
  const all = office();
  const good = { ...invoice(), number: "INV/2026-27/001" };
  expect(problemsOf(good, all)).toEqual({});
  expect(problemsOf(newPaper("invoice", all), all)).toMatchObject({ client: expect.any(String), items: expect.any(String) });
  expect(problemsOf({ ...good, until: "2020-01-01" }, all).until).toBeDefined();
  expect(problemsOf({ ...good, items: [{ ...good.items[0], description: " " }] }, all).items).toBeDefined();
  const other = { ...good, id: "other", number: " inv/2026-27/001 " };
  expect(problemsOf(good, { ...all, papers: [other] }).number).toMatch(/taken/);
  expect(problemsOf(good, { ...all, papers: [{ ...other, kind: "quote" }] }).number).toBeUndefined();
  const withGstin = { ...all, business: { ...all.business, gstin: "27AAPFU0939F1ZV" } };
  expect(problemsOf({ ...good, number: "INVOICE/2026-27/00001" }, withGstin).number).toMatch(/16/);
});

test("what is missing before a client can pay", () => {
  const { business } = office();
  expect(missingIn(business, invoice())).toEqual(["your address", "a bank account or UPI ID"]);
  expect(missingIn({ ...business, address: "1 Example Road", upiId: "example@upi" }, invoice())).toEqual([]);
  expect(gstinProblem({ gstin: "27AAPFU0939F1ZV", state: "Delhi" })).toMatch(/Maharashtra/);
  expect(gstinProblem({ gstin: "", state: "Delhi" })).toBeUndefined();
});

test("the choice of a visitor becomes an item with its price", () => {
  const lead = (clips: string, delivery: string) => ({ clips, delivery }) as Lead;
  expect(planOfLead(lead("100 clips", "10 days, Standard"), pricing)).toMatchObject({ quantity: 100, rate: 349 });
  expect(planOfLead(lead("100 clips", "7 days, Priority"), pricing)).toMatchObject({ quantity: 100, rate: 449 });
  expect(planOfLead(lead(trialChoice(pricing.trial), trialDelivery(pricing.trial)), pricing)).toMatchObject({ quantity: 1, rate: 299 });
  expect(planOfLead(lead("More than 500", ""), pricing)).toBeUndefined();
});

test("the message to a client names what is still open", () => {
  const { business } = office();
  const late = invoice({ until: "2026-12-20", payments: [{ id: "1", date: "2026-12-20", amount: 4_900, method: "UPI", reference: "" }] });
  const text = messageFor(late, { ...business, upiId: "example@upi" });
  expect(text).toContain("Still open: ₹30,000");
  expect(text).toContain("reminder");
  expect(text).toContain("UPI ID: example@upi");
});
