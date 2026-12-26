"use client";

import { FileText, MessageCircle, Phone, ReceiptIndianRupee, Trash2 } from "lucide-react";
import NextLink from "next/link";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, BtnLink, newId, Sheet } from "@/components/admin/ui";
import { money } from "@/lib/admin/money";
import type { Client } from "@/lib/admin/types";
import { ClientFields } from "./ClientFields";
import { callLink, chatLink, fullNumber, titleOf } from "./contact";
import { useEntries } from "./PaperList";
import { emptyClient, kinds, shortDate } from "./papers";
import { StateTag } from "./parts";

const isNamed = ({ name, company }: Client) => !!(name.trim() || company.trim());

/** Adds a client, or changes the details of one that a paper is made for */
export function ClientForm({ first, onSave, onClose }: { first?: Client; onSave: (client: Client) => void; onClose: () => void }) {
  const [client, setClient] = useState<Client>(() => first ?? { ...emptyClient(), id: newId(), createdAt: new Date().toISOString() });
  const [isTried, setTried] = useState(false);
  return (
    <Sheet
      title={first ? "Change the client" : "Add a client"}
      isOpen
      onClose={onClose}
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn tone="main" onClick={() => (isNamed(client) ? onSave(client) : setTried(true))}>
            {first ? "Save" : "Add client"}
          </Btn>
        </>
      }
    >
      <ClientFields
        value={client}
        onChange={(part) => setClient({ ...client, ...part })}
        error={isTried && !isNamed(client) ? "Fill in a name or a company." : undefined}
      />
    </Sheet>
  );
}

/** What a client was billed and still owes, from all invoices that went out */
export function useAccounts() {
  const invoices = useEntries("invoice").filter(({ paper }) => paper.status === "sent");
  return (id: string) => {
    const own = invoices.filter(({ paper }) => paper.client.id === id);
    const add = (key: "total" | "paid" | "due") => own.reduce((sum, { totals }) => sum + totals[key], 0);
    return { billed: add("total"), paid: add("paid"), due: add("due") };
  };
}

/** One client: sums, papers and details. What is typed here is saved at once. */
export function ClientSheet({ client, onClose }: { client: Client; onClose: () => void }) {
  const { changeOffice, confirm, site, toast, me } = useAdmin();
  const accountOf = useAccounts();
  const papers = [...useEntries("invoice"), ...useEntries("quote")]
    .filter(({ paper }) => paper.client.id === client.id)
    .sort((a, b) => b.paper.date.localeCompare(a.paper.date));
  // The note keeps the first name, so that typing a new one is a single change in the history
  const [note] = useState(`Changed the details of ${titleOf(client)}`);
  const { billed, paid, due } = accountOf(client.id);

  const remove = async () => {
    const yes = await confirm({
      title: `Delete ${titleOf(client)}?`,
      text: papers.length
        ? "The details and notes are deleted. Quotations and invoices stay, with the address that is printed on them."
        : "The details and notes are deleted. This cannot be undone.",
      action: "Delete",
      isDangerous: true,
    });
    if (!yes) return;
    changeOffice("clients", (now) => now.filter(({ id }) => id !== client.id), `Deleted the client ${titleOf(client)}`);
    if (me.role !== "viewer") toast("Client deleted.");
    onClose();
  };

  return (
    <Sheet
      title={titleOf(client)}
      isOpen
      onClose={onClose}
      size="lg"
      footer={
        <>
          <Btn tone="warn" icon={Trash2} className="mr-auto" onClick={remove}>
            Delete
          </Btn>
          <Btn tone="main" onClick={onClose}>
            Done
          </Btn>
        </>
      }
    >
      <div className="grid gap-6">
        <div className="flex flex-wrap gap-2">
          <BtnLink href={`/admin/quotations/new?client=${client.id}`} icon={FileText}>
            New quotation
          </BtnLink>
          <BtnLink href={`/admin/invoices/new?client=${client.id}`} icon={ReceiptIndianRupee}>
            New invoice
          </BtnLink>
          {fullNumber(client.phone) && (
            <>
              <BtnLink href={chatLink(client.phone, `Hi ${client.name || client.company}, this is ${site.name}.`)} target="_blank" icon={MessageCircle}>
                WhatsApp
              </BtnLink>
              <BtnLink href={callLink(client.phone)} icon={Phone}>
                Call
              </BtnLink>
            </>
          )}
        </div>
        <dl className="grid grid-cols-3 gap-3 rounded-[16px] bg-neutral-300 px-4 py-4">
          {[
            ["Billed", billed],
            ["Paid", paid],
            ["Open", due],
          ].map(([label, sum]) => (
            <div key={label} className="min-w-0">
              <dt className="text-[0.875rem] text-ink-300">{label}</dt>
              <dd className="mt-1 text-[1.0625rem] leading-tight font-bold tracking-[-0.02em] tabular-nums sm:text-[1.375rem]">{money(Number(sum))}</dd>
            </div>
          ))}
        </dl>
        <section>
          <h3 className="mb-1 text-[1.0625rem] font-semibold">Quotations and invoices</h3>
          {papers.length ? (
            <ul className="grid list-none p-0">
              {papers.map(({ paper, state, totals }) => (
                <li key={paper.id} className="border-t border-ink-500/10 first:border-0">
                  <NextLink
                    href={`${kinds[paper.kind].path}/${paper.id}`}
                    className="group grid min-h-12 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-2 text-[0.9375rem] sm:grid-cols-[minmax(0,1fr)_auto_6rem]"
                  >
                    <span className="min-w-0 max-sm:row-span-2">
                      <span className="font-medium group-hover:underline">
                        {kinds[paper.kind].name} {paper.number}
                      </span>
                      <span className="block text-[0.8125rem] text-ink-300">{shortDate(paper.date)}</span>
                    </span>
                    <span className="text-right font-medium tabular-nums">{money(totals.total)}</span>
                    <span className="text-right">
                      <StateTag state={state} />
                    </span>
                  </NextLink>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[0.9375rem] text-ink-300">None yet.</p>
          )}
        </section>
        <section>
          <h3 className="text-[1.0625rem] font-semibold">Details</h3>
          <p className="mt-0.5 mb-4 text-[0.875rem] text-ink-300">Saved while you type. Papers that exist already keep the old details.</p>
          <ClientFields
            value={client}
            onChange={(part) => changeOffice("clients", (now) => now.map((entry) => (entry.id === client.id ? { ...entry, ...part } : entry)), note)}
            error={isNamed(client) ? undefined : "Fill in a name or a company."}
          />
        </section>
      </div>
    </Sheet>
  );
}
