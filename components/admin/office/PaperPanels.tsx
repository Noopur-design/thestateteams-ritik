"use client";

import { Plus } from "lucide-react";
import NextLink from "next/link";
import { useRef, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { canOpen } from "@/components/admin/navigation";
import { Btn, NumberInput, Panel, Select, Tabs, TextInput } from "@/components/admin/ui";
import { inWords, isSameState, money, stateOf, toPaise, totalsOf } from "@/lib/admin/money";
import { nextNumber } from "@/lib/admin/numbers";
import type { Paper } from "@/lib/admin/types";
import { ClientForm } from "./ClientSheet";
import { titleOf } from "./contact";
import { addDays, emptyClient, kinds, type Problems } from "./papers";
import { Notice, SumLine } from "./parts";

type PartProps = { paper: Paper; onChange: (part: Partial<Paper>) => void };

/** Who the paper is for, with a way to add somebody or correct the details */
export function ClientPanel({ paper: { client, kind }, onChange, error, isNew }: PartProps & { error?: string; isNew: boolean }) {
  const { office, changeOffice } = useAdmin();
  const [form, setForm] = useState<"add" | "change" | null>(null);
  const isChosen = !!client.id;
  const current = office.clients.find(({ id }) => id === client.id);
  const clients = [...office.clients].sort((a, b) => titleOf(a).localeCompare(titleOf(b)));
  const options = [...clients, ...(isChosen && !current ? [client] : [])].map((entry) => ({
    value: entry.id,
    label: entry.company && entry.name ? `${entry.company} (${entry.name})` : titleOf(entry),
  }));
  const lines = [
    client.name !== titleOf(client) && client.name,
    client.address,
    [client.city, client.pincode].filter(Boolean).join(" "),
    client.state,
    client.phone,
    client.email,
  ].filter(Boolean);
  const isOutdated = current && JSON.stringify(printed(current)) !== JSON.stringify(printed(client));

  return (
    <Panel
      title="Client"
      actions={
        <Btn size="sm" className="min-h-10!" icon={Plus} onClick={() => setForm("add")}>
          Add a client
        </Btn>
      }
    >
      <div className="grid gap-4">
        <Select
          label="Who is it for?"
          value={client.id}
          error={error}
          onChange={(id) => onChange({ client: office.clients.find((entry) => entry.id === id) ?? emptyClient() })}
          options={[{ value: "", label: "Choose a client" }, ...options]}
        />
        {isChosen && (
          <div className="flex flex-wrap items-end justify-between gap-3">
            <address className="min-w-0 text-[0.9375rem] leading-normal wrap-anywhere not-italic">
              <span className="block font-medium">{titleOf(client)}</span>
              {lines.map((line, i) => (
                <span key={i} className="block text-ink-300">
                  {line}
                </span>
              ))}
              {client.gstin && <span className="block text-ink-300">GSTIN {client.gstin}</span>}
            </address>
            <Btn size="sm" className="min-h-10!" onClick={() => setForm("change")}>
              Change details
            </Btn>
          </div>
        )}
        {isOutdated && (
          <Notice>
            The details of this client have changed since.{" "}
            <button type="button" className="min-h-6 cursor-pointer font-semibold underline" onClick={() => onChange({ client: current })}>
              Use the new ones
            </button>
          </Notice>
        )}
        {isChosen && !current && (
          <p className="text-[0.875rem] text-ink-300">
            {isNew
              ? `Not in your clients yet. Saving this ${kinds[kind].one} adds them.`
              : `Not in your clients any more. This ${kinds[kind].one} keeps their details.`}
          </p>
        )}
      </div>
      {form && (
        <ClientForm
          first={form === "change" ? client : undefined}
          onClose={() => setForm(null)}
          onSave={(next) => {
            const isKnown = office.clients.some(({ id }) => id === next.id);
            if (isKnown || form === "add")
              void changeOffice(
                "clients",
                (now) => (isKnown ? now.map((entry) => (entry.id === next.id ? next : entry)) : [...now, next]),
                // Without the name: the history can never be changed, also not when a client asks to be deleted
                isKnown ? "Changed a client" : "Added a client",
              );
            onChange({ client: next });
            setForm(null);
          }}
        />
      )}
    </Panel>
  );
}

/** What a paper shows of a client. Notes, for example, are not printed. */
const printed = ({ name, company, email, phone, gstin, address, city, state, pincode }: Paper["client"]) => [
  name,
  company,
  email,
  phone,
  gstin,
  address,
  city,
  state,
  pincode,
];

export function NumberPanel({ paper, onChange, problems, isNew }: PartProps & { problems: Problems; isNew: boolean }) {
  const { office } = useAdmin();
  const { kind, date, until, number } = paper;
  const days = kind === "invoice" ? office.business.dueDays : office.business.quoteDays;
  // While somebody types a date, the field is empty for a moment
  const lastDate = useRef(date);
  const changeDate = (next: string) => {
    const before = date || lastDate.current;
    lastDate.current = next || before;
    onChange({
      date: next,
      // What was worked out from the old date moves along, what was typed in stays
      ...(next && until === addDays(before, days) && { until: addDays(next, days) }),
      ...(next && isNew && number === nextNumber(kind, before, office) && { number: nextNumber(kind, next, office) }),
    });
  };
  return (
    <Panel title="Number and dates">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput
          label={`${kinds[kind].name} number`}
          className="sm:col-span-2"
          autoComplete="off"
          spellCheck={false}
          hint={isNew ? "The next free one. You can change it." : undefined}
          error={problems.number}
          value={number}
          onChange={(next) => onChange({ number: next })}
        />
        <TextInput label="Date" type="date" error={problems.date} value={date} onChange={changeDate} />
        <TextInput
          label={kinds[kind].until}
          type="date"
          error={problems.until}
          hint={`You usually give ${days} days.`}
          value={until}
          onChange={(next) => onChange({ until: next })}
        />
      </div>
    </Panel>
  );
}

/** Discount, and GST for a business that is registered */
export function SumFields({ paper, onChange }: PartProps) {
  const { office, me } = useAdmin();
  const { business } = office;
  const { discount, taxRate, client } = paper;
  return (
    <Panel title={business.gstin ? "Discount and GST" : "Discount"}>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-end gap-3">
          <NumberInput
            label="How much"
            step="any"
            className="min-w-28 grow"
            max={discount.type === "percent" ? 100 : undefined}
            value={discount.value}
            onChange={(value) => onChange({ discount: { ...discount, value: discount.type === "percent" ? Math.min(100, value) : value } })}
          />
          <Tabs
            label="Discount in"
            value={discount.type}
            onChange={(type) => onChange({ discount: { type, value: type === "percent" ? Math.min(100, discount.value) : discount.value } })}
            items={[
              { value: "percent", label: "Percent" },
              { value: "amount", label: "Rupees" },
            ]}
          />
        </div>
        {business.gstin ? (
          <>
            <NumberInput
              label="GST in percent"
              step="any"
              max={100}
              hint="Your accountant knows which rate is right for your work."
              value={taxRate}
              onChange={(value) => onChange({ taxRate: Math.min(100, value) })}
            />
            {taxRate > 0 && client.id && <TaxNote paper={paper} />}
          </>
        ) : (
          <p className="text-[0.875rem] leading-normal text-pretty text-ink-300">
            No GST is added, because your business has no GSTIN{" "}
            {canOpen(me.role, "system") ? (
              <NextLink href="/admin/settings" className="underline">
                in the settings
              </NextLink>
            ) : (
              "in the settings"
            )}
            .
          </p>
        )}
      </div>
    </Panel>
  );
}

/** Which kind of GST it becomes, and why */
function TaxNote({ paper: { client } }: { paper: Paper }) {
  const { business } = useAdmin().office;
  const [ours, theirs] = [stateOf(business), stateOf(client)];
  if (!ours || !theirs)
    return (
      <Notice>
        {ours ? "The state of this client is missing." : "The state of your business is missing in the settings."} It decides between CGST with SGST, and IGST.
        Until it is filled in, this paper shows IGST.
      </Notice>
    );
  return (
    <p className="text-[0.875rem] leading-normal text-pretty text-ink-300">
      {isSameState(client, business)
        ? `Both of you are in ${ours}, so it is split into CGST and SGST.`
        : `You are in ${ours} and the client is in ${theirs}, so it is IGST.`}
    </p>
  );
}

/** The sums as they appear on the paper */
export function Sums({ paper }: { paper: Paper }) {
  const { business } = useAdmin().office;
  const { subtotal, discount, taxable, taxes, roundOff, total, paid, due } = totalsOf(paper, business);
  const isLarger = paper.discount.type === "amount" && toPaise(paper.discount.value) > subtotal;
  return (
    <Panel title="Total">
      <dl className="grid gap-2.5">
        <SumLine label="Items">{money(subtotal, true)}</SumLine>
        {discount > 0 && (
          <SumLine label={paper.discount.type === "percent" ? `Discount of ${paper.discount.value}%` : "Discount"}>{money(-discount, true)}</SumLine>
        )}
        {discount > 0 && taxes.length > 0 && <SumLine label="Taxable">{money(taxable, true)}</SumLine>}
        {taxes.map(({ name, rate, amount }) => (
          <SumLine key={name} label={`${name} ${rate}%`}>
            {money(amount, true)}
          </SumLine>
        ))}
        {roundOff !== 0 && <SumLine label="Round off">{money(roundOff, true)}</SumLine>}
        <SumLine label="Total" isStrong>
          {money(total)}
        </SumLine>
        {paid > 0 && (
          <>
            <SumLine label="Paid">{money(paid)}</SumLine>
            <SumLine label="Still open">{money(due)}</SumLine>
          </>
        )}
      </dl>
      <p className="mt-3 text-[0.875rem] leading-snug text-pretty text-ink-300">{inWords(total)}</p>
      {isLarger && <p className="mt-2 text-[0.875rem] text-[#b42318]">The discount is larger than the items, so nothing is left to pay.</p>}
    </Panel>
  );
}
