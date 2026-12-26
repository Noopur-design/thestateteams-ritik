"use client";

import { Plus, Users } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Empty, Page, Panel, SearchInput, Tabs, Tag } from "@/components/admin/ui";
import { money } from "@/lib/admin/money";
import type { Client } from "@/lib/admin/types";
import { ClientForm, ClientSheet, useAccounts } from "./ClientSheet";
import { titleOf } from "./contact";

export const ClientsPage = () => (
  <Suspense>
    <Clients />
  </Suspense>
);

function Clients() {
  const { office, changeOffice, toast, me } = useAdmin();
  const accountOf = useAccounts();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "due">("all");
  // Other screens link to one client: /admin/clients?open=<id>
  const [openId, setOpenId] = useState(useSearchParams().get("open"));
  const [isAdding, setAdding] = useState(false);

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const all = office.clients
    .map((client) => ({ client, account: accountOf(client.id) }))
    .sort((a, b) => titleOf(a.client).localeCompare(titleOf(b.client), undefined, { sensitivity: "base" }));
  const found = all.filter(({ client: { name, company, email, phone, city, state, gstin, notes } }) => {
    const content = [name, company, email, phone, city, state, gstin, notes].join(" ").toLowerCase();
    return words.every((word) => content.includes(word));
  });
  const owing = found.filter(({ account }) => account.due > 0);
  const shown = filter === "due" ? owing : found;
  const open = office.clients.find(({ id }) => id === openId);

  const add = (client: Client) => {
    changeOffice("clients", (now) => [...now, client], `Added the client ${titleOf(client)}`);
    if (me.role !== "viewer") toast("Client added.");
    setAdding(false);
  };
  const button = (
    <Btn tone="main" icon={Plus} onClick={() => setAdding(true)}>
      Add a client
    </Btn>
  );

  return (
    <Page title="Clients" text="Everyone you write quotations and invoices for, with what they were billed and still owe." actions={button}>
      <Panel>
        {all.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="flex min-w-60 grow">
              <SearchInput value={search} onChange={setSearch} label="Search name, company, city or number" />
            </div>
            <Tabs
              label="Clients"
              value={filter}
              onChange={setFilter}
              items={[
                { value: "all", label: "All", count: found.length },
                { value: "due", label: "Owe something", count: owing.length },
              ]}
            />
          </div>
        )}
        {shown.length ? (
          <ul className="grid list-none p-0">
            {shown.map(({ client, account }) => (
              <li key={client.id} className="border-t border-ink-500/10 first:border-0">
                <button
                  type="button"
                  onClick={() => setOpenId(client.id)}
                  className="grid min-h-15 w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 rounded-[12px] px-3 py-3 text-left text-[0.9375rem] leading-snug transition-colors hover:bg-neutral-300 sm:grid-cols-[minmax(0,1fr)_8rem_8rem]"
                >
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-x-2">
                      <span className="max-w-full truncate font-medium">{titleOf(client)}</span>
                      {client.isExample && <Tag>Example</Tag>}
                    </span>
                    <span className="block truncate text-[0.8125rem] text-ink-300">
                      {[client.company && client.name, client.city].filter(Boolean).join(", ") || client.phone || client.email || "No details yet"}
                    </span>
                  </span>
                  <span className="text-right tabular-nums max-sm:hidden">
                    <span className="block text-[0.8125rem] text-ink-300">Billed</span>
                    {money(account.billed)}
                  </span>
                  <span className="text-right tabular-nums">
                    <span className="block text-[0.8125rem] text-ink-300">Open</span>
                    <span className={account.due ? "font-semibold" : "text-ink-300"}>{money(account.due)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : all.length ? (
          <Empty icon={Users} title="Nobody found" text="No client matches the search and the filter above." />
        ) : (
          <Empty icon={Users} title="No clients yet" text="Add the first one here, or make one from an enquiry." action={button} />
        )}
      </Panel>
      {open && <ClientSheet key={open.id} client={open} onClose={() => setOpenId(null)} />}
      {isAdding && <ClientForm onSave={add} onClose={() => setAdding(false)} />}
    </Page>
  );
}
