"use client";

import clsx from "clsx";
import { Inbox, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, day, Empty, Page, Panel, SearchInput, Tabs, Tag } from "@/components/admin/ui";
import type { Lead, LeadStatus } from "@/lib/admin/types";
import { followUpText, isFollowUpDue, isWaiting, leadStates } from "./leads";
import { LeadSheet, NewLeadSheet } from "./LeadSheet";

export const EnquiriesPage = () => (
  <Suspense>
    <Enquiries />
  </Suspense>
);

function Enquiries() {
  const { isLive, office } = useAdmin();
  const { leads } = office;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<LeadStatus | "all" | "due">("all");
  // Other screens can link to one enquiry: /admin/enquiries?open=<id>
  const [openId, setOpenId] = useState(useSearchParams().get("open"));
  const [isAdding, setAdding] = useState(false);

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = leads
    .filter(({ name, contact, records, clips, message, notes, source }) => {
      const content = [name, contact, records, clips, message, notes, source].join(" ").toLowerCase();
      return words.every((word) => content.includes(word));
    })
    // Those who are waiting for us come first, then the newest
    .sort((a, b) => Number(isFollowUpDue(b)) - Number(isFollowUpDue(a)) || b.createdAt.localeCompare(a.createdAt));
  const matches = (lead: Lead, value: typeof filter) => value === "all" || (value === "due" ? isFollowUpDue(lead) : lead.status === value);
  const shown = found.filter((lead) => matches(lead, filter));
  const open = leads.find(({ id }) => id === openId);
  const dueCount = found.filter(isFollowUpDue).length;
  const button = (
    <Btn tone="main" icon={Plus} onClick={() => setAdding(true)}>
      Add an enquiry
    </Btn>
  );

  return (
    <Page title="Enquiries" text="Everybody who asked about your work, and what became of it." actions={button}>
      <Panel>
        {leads.length > 0 && (
          <div className="mb-4 grid gap-3">
            <SearchInput value={search} onChange={setSearch} label="Search name, contact or message" />
            <Tabs
              label="Status"
              value={filter}
              onChange={setFilter}
              items={[
                { value: "all", label: "All", count: found.length },
                ...(dueCount || filter === "due" ? [{ value: "due" as const, label: "Get back to", count: dueCount }] : []),
                ...leadStates.map(({ value, label }) => ({ value, label, count: found.filter(({ status }) => status === value).length })),
              ]}
            />
          </div>
        )}
        {shown.length ? (
          <ul className="grid list-none p-0">
            {shown.map((lead) => (
              <Row key={lead.id} lead={lead} onOpen={() => setOpenId(lead.id)} />
            ))}
          </ul>
        ) : leads.length ? (
          <Empty icon={Inbox} title="Nothing found" text="No enquiry matches the search and the filter above." />
        ) : (
          <Empty
            icon={Inbox}
            title="No enquiries yet"
            text="When somebody writes to you on WhatsApp or calls, add them here, so that nobody is forgotten."
            action={button}
          />
        )}
      </Panel>
      <p className="max-w-[72ch] text-[0.875rem] leading-normal text-pretty text-ink-300">
        Messages from the WhatsApp buttons on the website arrive in WhatsApp, not here: add them by hand.{" "}
        {isLive
          ? "What visitors send with the contact form is added by itself."
          : "The contact form adds itself to this list, but in the demo only when it is sent from this browser. For every visitor, that needs a database."}
      </p>
      {open && <LeadSheet key={open.id} lead={open} onClose={() => setOpenId(null)} />}
      {isAdding && <NewLeadSheet onClose={() => setAdding(false)} />}
    </Page>
  );
}

function Row({ lead, onOpen }: { lead: Lead; onOpen: () => void }) {
  const { name, records, clips, message, source, status, followUp, createdAt, isExample } = lead;
  const state = leadStates.find(({ value }) => value === status)!;
  const isDue = isFollowUpDue(lead);
  return (
    <li className="border-t border-ink-500/10 first:border-0">
      <button
        type="button"
        onClick={onOpen}
        className="grid min-h-15 w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 rounded-[12px] px-3 py-3 text-left text-[0.9375rem] leading-snug transition-colors hover:bg-neutral-300 sm:grid-cols-[minmax(0,1fr)_9rem_5.5rem]"
      >
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-x-2">
            <span className="max-w-full truncate font-medium">{name || "No name"}</span>
            {isExample && <Tag>Example</Tag>}
          </span>
          <span className="block truncate text-[0.875rem] text-ink-300">{[records, clips].filter(Boolean).join(", ") || message || "Nothing noted yet"}</span>
          {followUp && isWaiting(lead) && (
            <span className={clsx("mt-0.5 block text-[0.8125rem]", isDue ? "font-semibold text-[#b42318]" : "text-ink-300")}>{followUpText(lead)}</span>
          )}
        </span>
        <span className="text-[0.8125rem] text-ink-300 max-sm:hidden">
          <span className="block text-ink-500">{day(createdAt)}</span>
          {source}
        </span>
        <span className="justify-self-end">
          <Tag tone={state.tone}>{state.label}</Tag>
        </span>
      </button>
    </li>
  );
}
