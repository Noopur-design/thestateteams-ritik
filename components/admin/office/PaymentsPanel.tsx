"use client";

import { IndianRupee, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, IconBtn, newId, NumberInput, Panel, Select, Sheet, TextInput, today } from "@/components/admin/ui";
import { money, toPaise, totalsOf } from "@/lib/admin/money";
import type { Paper, Payment } from "@/lib/admin/types";
import { shortDate, stateOfPaper } from "./papers";
import { StateTag } from "./parts";

const methods = ["UPI", "Bank transfer", "Cash", "Card", "Other"];

/** What came in for an invoice, and what is still open. Saved at once. */
export function PaymentsPanel({ paper }: { paper: Paper }) {
  const { office, changeOffice, confirm, toast, me } = useAdmin();
  const [editing, setEditing] = useState<Payment | null>(null);
  const { total, paid, due } = totalsOf(paper, office.business);
  const canEdit = me.role !== "viewer";
  const change = (payments: Payment[], note: string) =>
    void changeOffice("papers", (now) => now.map((entry) => (entry.id === paper.id ? { ...entry, payments } : entry)), note);

  const save = (payment: Payment) => {
    const isNew = !paper.payments.some(({ id }) => id === payment.id);
    const next = isNew ? [...paper.payments, payment] : paper.payments.map((entry) => (entry.id === payment.id ? payment : entry));
    const sum = money(toPaise(payment.amount));
    change(next, `${isNew ? "Added" : "Changed"} a payment of ${sum} for ${paper.number}`);
    const { due: rest } = totalsOf({ ...paper, payments: next }, office.business);
    toast(rest ? `Payment saved. ${money(rest)} is still open.` : "Payment saved. The invoice is paid.");
    setEditing(null);
  };
  const remove = async ({ id, amount }: Payment) => {
    const sum = money(toPaise(amount));
    const yes = await confirm({
      title: `Remove the payment of ${sum}?`,
      text: "The amount is open again on this invoice.",
      action: "Remove",
      isDangerous: true,
    });
    if (yes)
      change(
        paper.payments.filter((entry) => entry.id !== id),
        `Removed a payment of ${sum} from ${paper.number}`,
      );
  };

  return (
    <Panel
      title="Payments"
      actions={
        canEdit &&
        paper.status !== "cancelled" && (
          <Btn
            tone={due ? "main" : "plain"}
            icon={IndianRupee}
            onClick={() => setEditing({ id: newId(), date: today(), amount: due / 100, method: "UPI", reference: "" })}
          >
            Add a payment
          </Btn>
        )
      }
    >
      <dl className="grid gap-x-6 gap-y-3 rounded-[16px] bg-neutral-300 px-4 py-4 max-sm:grid-cols-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
        {[
          ["Total", money(total)],
          ["Paid", money(paid)],
          [paid > total ? "Paid too much" : "Still open", money(paid > total ? paid - total : due)],
        ].map(([label, sum]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[0.875rem] text-ink-300">{label}</dt>
            <dd className="mt-1 text-[1.25rem] leading-tight font-bold tracking-[-0.02em] tabular-nums">{sum}</dd>
          </div>
        ))}
        <div>
          <dt className="text-[0.875rem] text-ink-300">Due on {shortDate(paper.until)}</dt>
          <dd className="mt-1.5">
            <StateTag state={stateOfPaper(paper, office.business)} />
          </dd>
        </div>
      </dl>
      {paper.payments.length > 0 && (
        <ul className="mt-3 grid list-none p-0">
          {paper.payments.map((payment) => (
            <li key={payment.id} className="flex items-center gap-3 border-t border-ink-500/10 py-2.5 text-[0.9375rem] first:border-0">
              <span className="min-w-0 grow leading-snug">
                <span className="font-medium tabular-nums">{money(toPaise(payment.amount))}</span> by {payment.method}
                <span className="block text-[0.8125rem] wrap-anywhere text-ink-300">
                  {shortDate(payment.date)}
                  {payment.reference && `, ${payment.reference}`}
                </span>
              </span>
              {canEdit && (
                <>
                  <IconBtn icon={Pencil} label={`Change the payment of ${money(toPaise(payment.amount))}`} onClick={() => setEditing(payment)} />
                  <IconBtn icon={Trash2} tone="warn" label={`Remove the payment of ${money(toPaise(payment.amount))}`} onClick={() => remove(payment)} />
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <PaymentSheet
          key={editing.id}
          first={editing}
          open={due + (paper.payments.some(({ id }) => id === editing.id) ? toPaise(editing.amount) : 0)}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
    </Panel>
  );
}

/** `open`: how much can still come in, in paise */
function PaymentSheet({ first, open, onSave, onClose }: { first: Payment; open: number; onSave: (payment: Payment) => void; onClose: () => void }) {
  const [payment, setPayment] = useState(first);
  const [isTried, setTried] = useState(false);
  const change = (part: Partial<Payment>) => setPayment({ ...payment, ...part });
  const extra = toPaise(payment.amount) - open;
  const isComplete = payment.amount > 0 && !!payment.date;
  return (
    <Sheet
      title="Payment"
      isOpen
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn tone="main" onClick={() => (isComplete ? onSave(payment) : setTried(true))}>
            Save payment
          </Btn>
        </>
      }
    >
      <div className="grid gap-4">
        <NumberInput
          label="Amount in rupees"
          step="any"
          value={payment.amount}
          onChange={(amount) => change({ amount })}
          error={isTried && !payment.amount ? "Fill in the amount." : undefined}
          hint={extra > 0 && open > 0 ? `This is ${money(extra)} more than what is open.` : `Open: ${money(open)}`}
        />
        <TextInput
          label="Received on"
          type="date"
          max={today()}
          value={payment.date}
          onChange={(date) => change({ date })}
          error={isTried && !payment.date ? "Choose a date." : undefined}
        />
        <Select
          label="Paid by"
          value={payment.method}
          onChange={(method) => change({ method })}
          options={methods.map((name) => ({ value: name, label: name }))}
        />
        <TextInput
          label="Reference"
          hint="For example the UPI or bank transaction number."
          value={payment.reference}
          onChange={(reference) => change({ reference })}
        />
      </div>
    </Sheet>
  );
}
