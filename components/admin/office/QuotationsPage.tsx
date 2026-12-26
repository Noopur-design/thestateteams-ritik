"use client";

import { useAdmin } from "@/components/admin/AdminProvider";
import { money } from "@/lib/admin/money";
import { PaperList, useEntries, type Entry, type Filter } from "./PaperList";
import type { PaperState } from "./papers";
import { Stats } from "./parts";

const only = (value: PaperState, label: string): Filter => ({ value, label, test: ({ state }) => state === value });
const filters = [only("draft", "Draft"), only("sent", "Sent"), only("accepted", "Accepted"), only("declined", "Declined"), only("expired", "Expired")];

const sum = (entries: Entry[]) => money(entries.reduce((total, { totals }) => total + totals.total, 0));
const count = ({ length }: Entry[]) => `${length} ${length === 1 ? "quotation" : "quotations"}`;

export function QuotationsPage() {
  const { papers } = useAdmin().office;
  const entries = useEntries("quote");
  const waiting = entries.filter(({ state }) => state === "sent");
  const accepted = entries.filter(({ state }) => state === "accepted");
  const open = accepted.filter(({ paper }) => !papers.some(({ quoteId }) => quoteId === paper.id));
  return (
    <PaperList
      kind="quote"
      text="Your prices for a client. When they accept, one button turns the quotation into an invoice."
      filters={filters}
      stats={
        <Stats
          items={[
            { label: "Waiting for an answer", value: sum(waiting), hint: count(waiting) },
            { label: "Accepted", value: sum(accepted), hint: count(accepted) },
            { label: "Accepted, no invoice yet", value: sum(open), hint: count(open) },
          ]}
        />
      }
    />
  );
}
