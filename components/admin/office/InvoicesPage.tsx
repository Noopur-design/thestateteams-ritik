"use client";

import { today } from "@/components/admin/ui";
import { money, toPaise } from "@/lib/admin/money";
import { Stats } from "./parts";
import { PaperList, useEntries, type Entry, type Filter } from "./PaperList";

const filters: Filter[] = [
  { value: "draft", label: "Draft", test: ({ state }) => state === "draft" },
  { value: "open", label: "Open", test: ({ paper, totals }) => paper.status === "sent" && totals.due > 0 },
  { value: "partly", label: "Partly paid", test: ({ paper, totals }) => paper.status === "sent" && totals.due > 0 && totals.paid > 0 },
  { value: "overdue", label: "Overdue", test: ({ state }) => state === "overdue" },
  { value: "paid", label: "Paid", test: ({ state }) => state === "paid" },
  { value: "cancelled", label: "Cancelled", test: ({ state }) => state === "cancelled" },
];

const due = (entries: Entry[]) => money(entries.reduce((total, { totals }) => total + totals.due, 0));
const count = (number: number, one: string) => `${number} ${one}${number === 1 ? "" : "s"}`;

export function InvoicesPage() {
  const sent = useEntries("invoice").filter(({ paper }) => paper.status === "sent");
  const open = sent.filter(({ totals }) => totals.due > 0);
  const overdue = sent.filter(({ state }) => state === "overdue");
  const payments = sent.flatMap(({ paper }) => paper.payments).filter(({ date }) => date.startsWith(today().slice(0, 7)));
  return (
    <PaperList
      kind="invoice"
      text="What clients owe you. You add each payment by hand, because the panel does not see your bank account."
      filters={filters}
      stats={
        <Stats
          items={[
            { label: "Open", value: due(open), hint: count(open.length, "invoice") },
            { label: "Overdue", value: due(overdue), hint: count(overdue.length, "invoice") },
            {
              label: "Paid this month",
              value: money(payments.reduce((total, { amount }) => total + toPaise(amount), 0)),
              hint: count(payments.length, "payment"),
            },
          ]}
        />
      }
    />
  );
}
