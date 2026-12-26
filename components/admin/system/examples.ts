import { firstOffice } from "@/lib/admin/first-workspace";
import type { Business, Paper, Workspace } from "@/lib/admin/types";

type Entry = { isExample?: boolean };
export const isOwn = ({ isExample }: Entry) => !isExample;

export const countExamples = ({ office, team }: Pick<Workspace, "office" | "team">) =>
  [office.clients, office.leads, office.papers, team].flat<Entry[][]>().filter(({ isExample }) => isExample).length;

/** Without the examples, your own numbers start at 1, unless the next number has already been chosen or used */
export function numbersWithoutExamples(business: Business, papers: Paper[]): Business {
  const first = firstOffice().business;
  const hasOwn = (kind: Paper["kind"]) => papers.some((paper) => paper.kind === kind && isOwn(paper));
  return {
    ...business,
    nextInvoice: business.nextInvoice === first.nextInvoice && !hasOwn("invoice") ? 1 : business.nextInvoice,
    nextQuote: business.nextQuote === first.nextQuote && !hasOwn("quote") ? 1 : business.nextQuote,
  };
}
