import { stateOfPaper } from "@/components/admin/office/papers";
import { totalsOf } from "@/lib/admin/money";
import type { Office } from "@/lib/admin/types";

/** What is still to be paid on invoices that were sent, in paise */
export function openInvoices({ papers, business }: Office) {
  const open = papers
    .filter(({ kind }) => kind === "invoice")
    .map((paper) => ({ state: stateOfPaper(paper, business), due: totalsOf(paper, business).due }))
    .filter(({ state }) => ["sent", "partly", "overdue"].includes(state));
  const inSum = (list: typeof open) => ({ count: list.length, amount: list.reduce((sum, { due }) => sum + due, 0) });
  return { open: inSum(open), overdue: inSum(open.filter(({ state }) => state === "overdue")) };
}

/** Quotations that were sent and can still be accepted */
export const openQuotations = ({ papers, business }: Office) =>
  papers.filter((paper) => paper.kind === "quote" && stateOfPaper(paper, business) === "sent").length;
