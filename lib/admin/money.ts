import type { Business, Client, Paper, PaperItem } from "./types";

/* All sums of quotations and invoices. They are counted in whole paise, because rupees with a decimal point add up wrong. */

/** Rupees as they are typed in: 349.5 becomes 34950 */
export const toPaise = (rupees: number) => Math.round(rupees * 100);

/** 13950000 becomes ₹1,39,500 and 34950 becomes ₹349.50. `isExact` always shows the paise, for columns. */
export const money = (paise: number, isExact = paise % 100 !== 0) =>
  `${paise < 0 ? "-" : ""}₹${(Math.abs(paise) / 100).toLocaleString("en-IN", { minimumFractionDigits: isExact ? 2 : 0, maximumFractionDigits: 2 })}`;

/** Quantities may have up to three decimals, e.g. 1.5 hours */
export const lineTotal = ({ quantity, rate }: Pick<PaperItem, "quantity" | "rate">) => Math.round((Math.round(quantity * 1000) * toPaise(rate)) / 1000);

/** `parts` of ten thousand, so that 12.5 percent is the whole number 1250 */
const share = (paise: number, parts: number) => Math.round((paise * parts) / 10_000);

export type Tax = { name: "CGST" | "SGST" | "IGST"; rate: number; amount: number };
export type Totals = {
  subtotal: number;
  discount: number;
  /** What the tax is worked out from */
  taxable: number;
  taxes: Tax[];
  /** What brings the total to whole rupees, up or down */
  roundOff: number;
  total: number;
  paid: number;
  /** What is still open */
  due: number;
};

/** The rate that counts. Without a GSTIN no tax may be added, but papers that went out with one keep theirs. */
export const taxRateOf = ({ status, taxRate }: Pick<Paper, "status" | "taxRate">, { gstin }: Pick<Business, "gstin">) =>
  status === "draft" && !gstin ? 0 : taxRate;

/** All sums of one quotation or invoice, in paise */
export function totalsOf(
  paper: Pick<Paper, "client" | "items" | "discount" | "taxRate" | "status" | "payments" | "business">,
  current: Pick<Business, "gstin" | "state">,
): Totals {
  const business = paper.business ?? current;
  const { type, value } = paper.discount;
  const subtotal = paper.items.reduce((sum, item) => sum + lineTotal(item), 0);
  const discount = Math.min(subtotal, type === "percent" ? share(subtotal, Math.round(value * 100)) : toPaise(value));
  const taxable = subtotal - discount;
  const rate = taxRateOf(paper, business);
  const parts = Math.round(rate * 100);
  const half = { rate: rate / 2, amount: share(taxable, parts / 2) };
  const taxes: Tax[] = !rate
    ? []
    : isSameState(paper.client, business)
      ? [
          { name: "CGST", ...half },
          { name: "SGST", ...half },
        ]
      : [{ name: "IGST", rate, amount: share(taxable, parts) }];
  const exact = taxes.reduce((sum, { amount }) => sum + amount, taxable);
  const total = Math.round(exact / 100) * 100;
  const paid = paper.payments.reduce((sum, { amount }) => sum + toPaise(amount), 0);
  return { subtotal, discount, taxable, taxes, roundOff: total - exact, total, paid, due: paper.status === "cancelled" ? 0 : Math.max(0, total - paid) };
}

/** The states and union territories with the number that every GSTIN starts with */
export const states: [code: string, name: string][] = [
  ["35", "Andaman and Nicobar Islands"],
  ["37", "Andhra Pradesh"],
  ["12", "Arunachal Pradesh"],
  ["18", "Assam"],
  ["10", "Bihar"],
  ["04", "Chandigarh"],
  ["22", "Chhattisgarh"],
  ["26", "Dadra and Nagar Haveli and Daman and Diu"],
  ["07", "Delhi"],
  ["30", "Goa"],
  ["24", "Gujarat"],
  ["06", "Haryana"],
  ["02", "Himachal Pradesh"],
  ["01", "Jammu and Kashmir"],
  ["20", "Jharkhand"],
  ["29", "Karnataka"],
  ["32", "Kerala"],
  ["38", "Ladakh"],
  ["31", "Lakshadweep"],
  ["23", "Madhya Pradesh"],
  ["27", "Maharashtra"],
  ["14", "Manipur"],
  ["17", "Meghalaya"],
  ["15", "Mizoram"],
  ["13", "Nagaland"],
  ["21", "Odisha"],
  ["34", "Puducherry"],
  ["03", "Punjab"],
  ["08", "Rajasthan"],
  ["11", "Sikkim"],
  ["33", "Tamil Nadu"],
  ["36", "Telangana"],
  ["16", "Tripura"],
  ["09", "Uttar Pradesh"],
  ["05", "Uttarakhand"],
  ["19", "West Bengal"],
];

const letters = (text: string) =>
  text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z]/g, "");
/** Delhi and New Delhi are the same, and so are "Tamil Nadu" and "tamilnadu" */
const plain = (state: string) => letters(state).replace(/^(new|nctof)delhi$/, "delhi");

/** The state somebody is in: what is written in the address, or else what the GSTIN says */
export const stateOf = ({ state, gstin }: Pick<Client, "state" | "gstin">) => {
  const found = state ? states.find(([, name]) => letters(name) === plain(state)) : states.find(([code]) => gstin.startsWith(code));
  return found?.[1] ?? state.trim();
};
export const stateCode = (state: string) => states.find(([, name]) => name === state)?.[0];

/** Decides between CGST with SGST, and IGST */
export function isSameState(client: Pick<Client, "state" | "gstin">, business: Pick<Business, "state" | "gstin">) {
  const state = stateOf(business);
  return !!state && plain(state) === plain(stateOf(client));
}

const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** Checks the form of a GSTIN and its last character, which is worked out from the others. That finds nearly every typing error. */
export function isGstin(gstin: string) {
  if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin)) return false;
  const sum = [...gstin.slice(0, 14)].reduce((total, character, i) => {
    const product = DIGITS.indexOf(character) * (i % 2 ? 2 : 1);
    return total + Math.floor(product / 36) + (product % 36);
  }, 0);
  return DIGITS[(36 - (sum % 36)) % 36] === gstin[14];
}

const small = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const tens = "zero ten twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const units: [size: number, name: string][] = [
  [10_000_000, "crore"],
  [100_000, "lakh"],
  [1_000, "thousand"],
  [100, "hundred"],
];

/** A whole number in words, counted in lakh and crore */
function words(number: number): string {
  if (number < 20) return small[number];
  if (number < 100) return tens[Math.floor(number / 10)] + (number % 10 ? `-${small[number % 10]}` : "");
  const [size, name] = units.find(([least]) => number >= least)!;
  const rest = number % size;
  return `${words(Math.floor(number / size))} ${name}${rest ? ` ${words(rest)}` : ""}`;
}

/** 13950000 becomes "Rupees one lakh thirty-nine thousand five hundred only" */
export function inWords(paise: number) {
  const whole = Math.round(Math.abs(paise));
  const rest = whole % 100;
  return `Rupees ${words(Math.floor(whole / 100))}${rest ? ` and ${words(rest)} paise` : ""} only`;
}
