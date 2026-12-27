import { describe, expect, test } from "vitest";
import { inWords, isGstin, isSameState, lineTotal, money, stateOf, toPaise, totalsOf } from "@/lib/admin/money";
import type { Client, Paper } from "@/lib/admin/types";

const client = (state: string, gstin = "") => ({ state, gstin }) as Client;
const item = (quantity: number, rate: number) => ({ id: "1", description: "Clips", detail: "", quantity, rate });
type Input = Parameters<typeof totalsOf>[0];
const paper = (changes: Partial<Input> = {}): Input => ({
  client: client("Delhi"),
  items: [item(100, 349)],
  discount: { type: "percent", value: 0 },
  taxRate: 0,
  status: "sent",
  payments: [],
  ...changes,
});
const delhi = { state: "Delhi", gstin: "" };
const payment = (amount: number) => ({ id: String(amount), date: "2026-12-27", amount, method: "UPI", reference: "" });

describe("sums", () => {
  test("rupees with paise add up exactly", () => {
    expect([toPaise(0.1) + toPaise(0.2), toPaise(1.005), toPaise(349.5)]).toEqual([30, 100, 34950]);
    expect([lineTotal({ quantity: 1.5, rate: 333.33 }), lineTotal({ quantity: 3, rate: 0.07 }), lineTotal({ quantity: 0, rate: 5 })]).toEqual([50000, 21, 0]);
  });

  test("money is written the Indian way", () => {
    expect([money(13_950_000), money(34_950), money(-5000), money(100, true)]).toEqual(["₹1,39,500", "₹349.50", "-₹50", "₹1.00"]);
  });

  test("a paper without tax and discount", () => {
    expect(totalsOf(paper(), delhi)).toEqual({
      subtotal: 3_490_000,
      discount: 0,
      taxable: 3_490_000,
      taxes: [],
      roundOff: 0,
      total: 3_490_000,
      paid: 0,
      due: 3_490_000,
    });
  });

  test("the same state pays CGST and SGST, another one IGST", () => {
    const [cgst, sgst] = totalsOf(paper({ taxRate: 18 }), delhi).taxes;
    expect([cgst, sgst]).toEqual([
      { name: "CGST", rate: 9, amount: 314_100 },
      { name: "SGST", rate: 9, amount: 314_100 },
    ]);
    const other = totalsOf(paper({ taxRate: 18, client: client("Maharashtra") }), delhi);
    expect(other.taxes).toEqual([{ name: "IGST", rate: 18, amount: 628_200 }]);
    expect(other.total).toBe(4_118_200);
  });

  test("the discount comes before the tax, and is never larger than the sum", () => {
    expect(totalsOf(paper({ discount: { type: "percent", value: 12.5 }, taxRate: 18 }), delhi)).toMatchObject({ discount: 436_250, taxable: 3_053_750 });
    expect(totalsOf(paper({ discount: { type: "amount", value: 99_999 } }), delhi)).toMatchObject({ discount: 3_490_000, taxable: 0, total: 0, due: 0 });
  });

  test("the total is in whole rupees, and says what was rounded", () => {
    const { total, roundOff, taxable, taxes } = totalsOf(paper({ items: [item(1, 99.99)], taxRate: 18 }), delhi);
    expect(total % 100).toBe(0);
    expect(taxable + taxes.reduce((sum, { amount }) => sum + amount, 0) + roundOff).toBe(total);
    expect(Math.abs(roundOff)).toBeLessThanOrEqual(50);
  });

  test("payments lower what is open, but never below nothing", () => {
    expect(totalsOf(paper({ payments: [payment(10_000), payment(4_900.5)] }), delhi)).toMatchObject({ paid: 1_490_050, due: 1_999_950 });
    expect(totalsOf(paper({ payments: [payment(50_000)] }), delhi).due).toBe(0);
    expect(totalsOf(paper({ status: "cancelled" }), delhi).due).toBe(0);
  });

  test("a draft without our GSTIN adds no tax, and a sent paper keeps the details of its day", () => {
    expect(totalsOf(paper({ status: "draft", taxRate: 18 }), delhi).taxes).toEqual([]);
    const business = { state: "Maharashtra", gstin: "" } as Paper["business"];
    expect(totalsOf(paper({ taxRate: 18, business }), delhi).taxes[0].name).toBe("IGST");
  });
});

describe("states and GSTIN", () => {
  test("a state is found by its name or by the GSTIN", () => {
    expect([stateOf(client("new delhi")), stateOf(client("tamilnadu")), stateOf(client("", "27")), stateOf(client(" Elsewhere "))]).toEqual([
      "Delhi",
      "Tamil Nadu",
      "Maharashtra",
      "Elsewhere",
    ]);
    expect([isSameState(client("New Delhi"), delhi), isSameState(client(""), delhi), isSameState(client(""), client(""))]).toEqual([true, false, false]);
  });

  test("a typing error in a GSTIN is found", () => {
    // The example in the documentation of the GST network
    expect(isGstin("27AAPFU0939F1ZV")).toBe(true);
    for (const wrong of ["27AAPFU0939F1ZW", "27AAPFU0993F1ZV", "27AAPFU0939F1Z", "27aapfu0939f1zv", ""]) expect(isGstin(wrong), wrong).toBe(false);
  });
});

test("amounts in words count in lakh and crore", () => {
  expect(inWords(13_950_000)).toBe("Rupees one lakh thirty-nine thousand five hundred only");
  expect(inWords(1_234_567_89)).toBe("Rupees twelve lakh thirty-four thousand five hundred sixty-seven and eighty-nine paise only");
  expect(inWords(2_000_000_000)).toBe("Rupees two crore only");
  expect(inWords(0)).toBe("Rupees zero only");
});
