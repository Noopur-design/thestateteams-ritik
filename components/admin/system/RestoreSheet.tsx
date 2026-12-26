"use client";

import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, day, Select, Sheet } from "@/components/admin/ui";
import { withChanges } from "@/lib/cms/defaults";
import type { Backup } from "./backup";

export type Scope = "all" | "site" | "office";
const scopes: { value: Scope; label: string; warning: string }[] = [
  { value: "all", label: "Everything", warning: "Everything that is in the panel now is replaced, and what is not in the backup is deleted." },
  {
    value: "site",
    label: "Only the website and its uploads",
    warning: "The website, the draft and the published versions are replaced. What you uploaded after the backup stays in Uploads.",
  },
  {
    value: "office",
    label: "Only enquiries, clients, quotations and invoices",
    warning: "All enquiries, clients, quotations, invoices and the details for invoices are replaced.",
  },
];

type Props = { backup: Backup; isBusy: boolean; onRestore: (scope: Scope) => void; onClose: () => void };

/** What is in a backup, before it replaces anything */
export function RestoreSheet({ backup, isBusy, onRestore, onClose }: Props) {
  const { me } = useAdmin();
  const [scope, setScope] = useState<Scope>("all");
  const { workspace, files, savedAt } = backup;
  const { office, draft, versions } = workspace;
  const counts: [string, number][] = [
    ["Videos and pictures", withChanges(draft).media.length],
    ["Uploaded files", files.length],
    ["Published versions", versions.length],
    ["Enquiries", office.leads.length],
    ["Clients", office.clients.length],
    ["Quotations", office.papers.filter(({ kind }) => kind === "quote").length],
    ["Invoices", office.papers.filter(({ kind }) => kind === "invoice").length],
  ];
  return (
    <Sheet
      title={`Backup of ${day(savedAt)}`}
      isOpen
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Btn disabled={isBusy} onClick={onClose}>
            Cancel
          </Btn>
          <Btn tone="danger" disabled={isBusy || me.role === "viewer"} onClick={() => onRestore(scope)}>
            {isBusy ? "Putting it back" : "Replace"}
          </Btn>
        </>
      }
    >
      <dl className="mb-5 grid divide-y divide-ink-500/10 rounded-[16px] bg-neutral-300 px-4 py-1">
        {counts.map(([name, count]) => (
          <div key={name} className="flex justify-between gap-4 py-2 text-[0.9375rem]">
            <dt className="text-ink-300">{name}</dt>
            <dd className="font-medium tabular-nums">{count}</dd>
          </div>
        ))}
      </dl>
      <Select label="What should come back?" options={scopes} value={scope} onChange={setScope} />
      <p className="mt-4 text-[0.9375rem] leading-normal text-pretty text-[#b42318]">{scopes.find(({ value }) => value === scope)?.warning}</p>
    </Sheet>
  );
}
