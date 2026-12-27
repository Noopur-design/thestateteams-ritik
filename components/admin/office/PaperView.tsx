"use client";

import { Ban, Copy, MessageCircle, Pencil, Printer, ReceiptIndianRupee, RotateCcw, Trash2 } from "lucide-react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, BtnLink, Page, Panel, Tabs } from "@/components/admin/ui";
import type { Paper } from "@/lib/admin/types";
import { titleOf } from "./contact";
import { FitSheet, PaperSheet } from "./PaperSheet";
import { kinds, shortDate, stateOfPaper, withBusiness } from "./papers";
import { MissingDetails, StateTag } from "./parts";
import { PaymentsPanel } from "./PaymentsPanel";
import { SendSheet } from "./SendSheet";

/** A quotation or invoice that went out: its state, its payments and the sheet as the client sees it */
export function PaperView({ paper, onChange }: { paper: Paper; onChange: () => void }) {
  const { office, changeOffice, confirm, toast, me } = useAdmin();
  const router = useRouter();
  const [isSending, setSending] = useState(false);
  const { kind, number, status } = paper;
  const { name, one, path } = kinds[kind];
  const isInvoice = kind === "invoice";
  const isCancelled = status === "cancelled";
  const isViewer = me.role === "viewer";
  const quote = office.papers.find(({ id }) => id === paper.quoteId);
  const setStatus = (next: Paper["status"], note: string) =>
    void changeOffice("papers", (now) => now.map((entry) => (entry.id === paper.id ? withBusiness({ ...entry, status: next }, office.business) : entry)), note);

  const edit = async () => {
    const yes = await confirm({
      title: `Change a ${one} that was sent?`,
      text: `Your client already has ${number}. After a change, their copy and yours are different until you send it again.`,
      action: "Change it",
    });
    if (yes) onChange();
  };
  const cancel = async () => {
    const yes = await confirm({
      title: `Cancel the invoice ${number}?`,
      text: "It stays in the list with its number, but nothing is open on it any more. Tell your client about it. An invoice that was sent is not deleted, so that no number is missing.",
      action: "Cancel the invoice",
      isDangerous: true,
    });
    if (!yes) return;
    setStatus("cancelled", `Cancelled the invoice ${number}`);
    toast("Invoice cancelled.");
  };
  const remove = async () => {
    const yes = await confirm({ title: `Delete the ${one} ${number}?`, text: "This cannot be undone.", action: "Delete", isDangerous: true });
    if (!yes) return;
    void changeOffice("papers", (now) => now.filter(({ id }) => id !== paper.id), `Deleted the ${one} ${number}`);
    toast(`${name} deleted.`);
    router.replace(path);
  };

  return (
    <Page
      title={`${name} ${number}`}
      text={`For ${titleOf(paper.client)}, ${shortDate(paper.date)}`}
      actions={
        <>
          <BtnLink href={`${path}/${paper.id}/print`} tone="outline" icon={Printer}>
            Print or save as PDF
          </BtnLink>
          {!isCancelled && (
            <Btn tone="outline" icon={MessageCircle} onClick={() => setSending(true)}>
              Send by WhatsApp
            </Btn>
          )}
        </>
      }
    >
      {!isCancelled && <MissingDetails paper={paper} />}
      {isInvoice ? <PaymentsPanel paper={paper} /> : <AnswerPanel paper={paper} onAnswer={setStatus} />}
      <Panel
        title={`The ${one}`}
        actions={
          !isViewer && (
            <>
              {!isCancelled && (
                <Btn icon={Pencil} onClick={edit}>
                  Change
                </Btn>
              )}
              <BtnLink href={`${path}/new?from=${paper.id}`} icon={Copy}>
                Copy
              </BtnLink>
            </>
          )
        }
      >
        {quote && (
          <p className="mb-4 text-[0.9375rem] text-ink-300">
            Made from the quotation{" "}
            <NextLink href={`${kinds.quote.path}/${quote.id}`} className="font-medium text-ink-500 underline">
              {quote.number}
            </NextLink>
            .
          </p>
        )}
        <div className="rounded-[12px] bg-neutral-300 p-3 sm:p-5">
          <FitSheet>
            <PaperSheet paper={paper} />
          </FitSheet>
        </div>
      </Panel>
      {!isViewer && (
        <div className="flex flex-wrap gap-2">
          {isInvoice && !isCancelled && (
            <Btn tone="warn" icon={Ban} onClick={cancel}>
              Cancel the invoice
            </Btn>
          )}
          {isCancelled && (
            <Btn tone="outline" icon={RotateCcw} onClick={() => setStatus("sent", `Took back the cancellation of ${number}`)}>
              Take the cancellation back
            </Btn>
          )}
          {(!isInvoice || paper.isExample) && (
            <Btn tone="warn" icon={Trash2} onClick={remove}>
              {isInvoice ? "Delete the example" : "Delete the quotation"}
            </Btn>
          )}
        </div>
      )}
      {isSending && <SendSheet paper={paper} onClose={() => setSending(false)} />}
    </Page>
  );
}

/** What the client said to a quotation, and the invoice that follows */
function AnswerPanel({ paper, onAnswer }: { paper: Paper; onAnswer: (status: Paper["status"], note: string) => void }) {
  const { office, me } = useAdmin();
  const invoices = office.papers.filter(({ quoteId }) => quoteId === paper.id);
  const state = stateOfPaper(paper, office.business);
  return (
    <Panel
      title="Answer of the client"
      actions={
        me.role !== "viewer" &&
        paper.status !== "declined" && (
          <BtnLink
            href={`/admin/invoices/new?from=${paper.id}`}
            tone={paper.status === "accepted" && !invoices.length ? "main" : "plain"}
            icon={ReceiptIndianRupee}
          >
            {invoices.length ? "Make another invoice" : "Turn it into an invoice"}
          </BtnLink>
        )
      }
    >
      <div className="grid gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Tabs
            label="Answer"
            value={paper.status}
            onChange={(status) => onAnswer(status, `Set the quotation ${paper.number} to "${status === "sent" ? "no answer yet" : status}"`)}
            items={[
              { value: "sent", label: "No answer yet" },
              { value: "accepted", label: "Accepted" },
              { value: "declined", label: "Declined" },
            ]}
          />
          {state === "expired" && (
            <>
              <StateTag state="expired" />
              <span className="text-[0.875rem] text-ink-300">It was valid until {shortDate(paper.until)}.</span>
            </>
          )}
        </div>
        {invoices.length > 0 && (
          <ul className="grid list-none gap-1 p-0 text-[0.9375rem]">
            {invoices.map((invoice) => (
              <li key={invoice.id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <NextLink href={`${kinds.invoice.path}/${invoice.id}`} className="inline-flex min-h-10 items-center font-medium underline">
                  Invoice {invoice.number}
                </NextLink>
                <StateTag state={stateOfPaper(invoice, office.business)} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Panel>
  );
}
