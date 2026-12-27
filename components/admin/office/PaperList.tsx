"use client";

import { Download, FileText, Plus } from "lucide-react";
import NextLink from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, BtnLink, Empty, Page, Panel, SearchInput, Select, Tabs, Tag, today } from "@/components/admin/ui";
import { money, totalsOf, type Totals } from "@/lib/admin/money";
import { financialYear } from "@/lib/admin/numbers";
import type { Paper } from "@/lib/admin/types";
import { titleOf } from "./contact";
import { downloadCsv } from "./csv";
import { addDays, kinds, shortDate, stateNames, stateOfPaper, type Kind, type PaperState } from "./papers";
import { StateTag } from "./parts";

export type Entry = { paper: Paper; state: PaperState; totals: Totals };
export type Filter = { value: string; label: string; test: (entry: Entry) => boolean };

/** All quotations or all invoices with their sums, the newest first */
export function useEntries(kind: Kind): Entry[] {
  const { papers, business } = useAdmin().office;
  return useMemo(
    () =>
      papers
        .filter((paper) => paper.kind === kind)
        .map((paper) => ({ paper, state: stateOfPaper(paper, business), totals: totalsOf(paper, business) }))
        .sort((a, b) => b.paper.date.localeCompare(a.paper.date) || b.paper.number.localeCompare(a.paper.number, undefined, { numeric: true })),
    [papers, business, kind],
  );
}

const ALL = "all";
/** The months and financial years to choose from */
function periodsOf(entries: Entry[]) {
  const month = today().slice(0, 7);
  const lastMonth = addDays(`${month}-01`, -1).slice(0, 7);
  const years = [...new Set([financialYear(today()), ...entries.map(({ paper }) => financialYear(paper.date))])].sort().reverse();
  return [
    { value: ALL, label: "All dates", test: () => true },
    { value: "month", label: "This month", test: (date: string) => date.startsWith(month) },
    { value: "last", label: "Last month", test: (date: string) => date.startsWith(lastMonth) },
    ...years.map((year) => ({ value: year, label: `April to March ${year}`, test: (date: string) => financialYear(date) === year })),
  ];
}

type Props = { kind: Kind; text: string; filters: Filter[]; stats: ReactNode };

/** The list of quotations or invoices */
export function PaperList({ kind, text, filters, stats }: Props) {
  const entries = useEntries(kind);
  const [filter, setFilter] = useState(ALL);
  const [period, setPeriod] = useState(ALL);
  const [search, setSearch] = useState("");
  const { many, one, path, until } = kinds[kind];
  const isInvoice = kind === "invoice";

  const periods = periodsOf(entries);
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = entries.filter(({ paper }) => {
    const { name, company, city, email, phone } = paper.client;
    const content = [paper.number, name, company, city, email, phone, ...paper.items.map((item) => item.description)].join(" ").toLowerCase();
    return words.every((word) => content.includes(word)) && periods.find(({ value }) => value === period)?.test(paper.date);
  });
  const shown = found.filter((entry) => filter === ALL || filters.find(({ value }) => value === filter)?.test(entry));
  const add = (
    <BtnLink href={`${path}/new`} tone="main" icon={Plus}>
      New {one}
    </BtnLink>
  );

  const download = () => {
    const rupees = (paise: number) => (paise / 100).toFixed(2);
    const tax = ({ taxes }: Totals, name: string) => rupees(taxes.find((entry) => entry.name === name)?.amount ?? 0);
    downloadCsv(`${many}-${today()}.csv`, [
      [
        "Number",
        "Status",
        "Date",
        until,
        "Client",
        "Company",
        "Client GSTIN",
        "State",
        "Before discount",
        "Discount",
        "Taxable",
        "CGST",
        "SGST",
        "IGST",
        "Round off",
        "Total",
      ].concat(isInvoice ? ["Paid", "Open"] : []),
      ...shown.map(({ paper, state, totals }) => [
        paper.number,
        stateNames[state],
        paper.date,
        paper.until,
        paper.client.name,
        paper.client.company,
        paper.client.gstin,
        paper.client.state,
        ...[rupees(totals.subtotal), rupees(totals.discount), rupees(totals.taxable), tax(totals, "CGST"), tax(totals, "SGST"), tax(totals, "IGST")].map(
          Number,
        ),
        Number(rupees(totals.roundOff)),
        Number(rupees(totals.total)),
        ...(isInvoice ? [Number(rupees(totals.paid)), Number(rupees(totals.due))] : []),
      ]),
    ]);
  };

  return (
    <Page title={kinds[kind].name + "s"} text={text} actions={add}>
      {stats}
      <Panel>
        <div className="mb-4 grid gap-3">
          <div className="flex flex-wrap items-end gap-3">
            <SearchInput value={search} onChange={setSearch} label="Search number, client or item" />
            <div className="flex grow gap-3 sm:grow-0">
              <Period value={period} onChange={setPeriod} periods={periods} />
              <Btn icon={Download} onClick={download} disabled={!shown.length} title="Saves the list below as a CSV table for Excel or Google Sheets">
                Download list
              </Btn>
            </div>
          </div>
          <Tabs
            label="Status"
            value={filter}
            onChange={setFilter}
            items={[
              { value: ALL, label: "All", count: found.length },
              ...filters.map(({ value, label, test }) => ({ value, label, count: found.filter(test).length })),
            ]}
          />
        </div>
        {shown.length ? (
          <div>
            <div className={`${columns} px-3 pb-2 text-[0.8125rem] text-ink-300 max-sm:hidden`} aria-hidden="true">
              <span>Number and date</span>
              <span>Client</span>
              <span>{until}</span>
              <span className="text-right">Amount</span>
              <span className="text-right">Status</span>
            </div>
            <ul className="grid list-none p-0">
              {shown.map((entry) => (
                <Row key={entry.paper.id} {...entry} />
              ))}
            </ul>
          </div>
        ) : entries.length ? (
          <Empty icon={FileText} title={`No ${many} here`} text="Nothing matches the search and the filters above." />
        ) : (
          <Empty icon={FileText} title={`No ${many} yet`} text={`The first one takes a minute: choose a client, add a plan and save.`} action={add} />
        )}
      </Panel>
    </Page>
  );
}

const Period = ({ value, onChange, periods }: { value: string; onChange: (value: string) => void; periods: { value: string; label: string }[] }) => (
  <div className="min-w-0 grow sm:w-52 [&_label]:sr-only">
    <Select label="Date" value={value} onChange={onChange} options={periods} />
  </div>
);

const columns = "grid items-center gap-x-4 sm:grid-cols-[minmax(8.75rem,1fr)_minmax(0,1.8fr)_6rem_minmax(6rem,0.8fr)_6rem]";

function Row({ paper, state, totals: { total, due } }: Entry) {
  const { client, number, date, until, kind, isExample } = paper;
  const isOpen = kind === "invoice" && due > 0 && due < total;
  return (
    <li className="border-t border-ink-500/10">
      <NextLink
        href={`${kinds[kind].path}/${paper.id}`}
        className={`${columns} min-h-15 rounded-[12px] px-3 py-3 text-[0.9375rem] leading-snug transition-colors hover:bg-neutral-300 max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-y-1`}
      >
        <span className="min-w-0 max-sm:order-2 max-sm:text-[0.875rem] max-sm:text-ink-300">
          <span className="wrap-anywhere sm:font-medium">{number}</span>
          <span className="block text-[0.8125rem] text-ink-300 max-sm:hidden">{shortDate(date)}</span>
          {isExample && (
            <span className="ml-2 sm:hidden">
              <Tag>Example</Tag>
            </span>
          )}
        </span>
        <span className="flex min-w-0 flex-col max-sm:order-1">
          <span className="truncate font-medium">{titleOf(client)}</span>
          <span className="flex min-w-0 items-center gap-2 text-[0.8125rem] text-ink-300 max-sm:hidden">
            <span className="truncate">{client.company ? client.name : client.city}</span>
            {isExample && <Tag>Example</Tag>}
          </span>
        </span>
        <span className="text-[0.875rem] text-ink-300 tabular-nums max-sm:order-4">
          <span className="sm:hidden">{kinds[kind].until} </span>
          {shortDate(until)}
        </span>
        <span className="flex flex-col text-right tabular-nums max-sm:order-1">
          <span className="font-semibold">{money(total)}</span>
          {isOpen && <span className="text-[0.8125rem] text-ink-300">{money(due)} open</span>}
        </span>
        <span className="justify-self-end max-sm:order-3">
          <StateTag state={state} />
        </span>
      </NextLink>
    </li>
  );
}
