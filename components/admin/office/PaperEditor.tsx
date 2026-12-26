"use client";

import { Check, Copy, MessageCircle, Printer, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, BtnLink, Page, Panel, TextArea } from "@/components/admin/ui";
import { money, totalsOf } from "@/lib/admin/money";
import type { Paper } from "@/lib/admin/types";
import { PaperItems } from "./PaperItems";
import { ClientPanel, NumberPanel, SumFields, Sums } from "./PaperPanels";
import { counterAfter, isEmptyItem, kinds, problemsOf, withBusiness } from "./papers";
import { MissingDetails, Notice } from "./parts";
import { SendSheet } from "./SendSheet";
import { useLeaveGuard } from "./useLeaveGuard";

/** What was typed but not saved. With it, the back button of the browser loses nothing. */
const unsaved = new Map<string, Paper>();

type Props = {
  /** Under which unsaved changes are remembered */
  name: string;
  first: () => Paper;
  /** The paper as it is in the list, unless it is new */
  saved?: Paper;
  /** The enquiry that a new quotation answers */
  leadId?: string;
  onDone?: () => void;
};

/** The fields of a quotation or invoice. Nothing changes in the list before "Save". */
export function PaperEditor({ name, first, saved, leadId, onDone }: Props) {
  const { office, changeOffice, confirm, toast } = useAdmin();
  const router = useRouter();
  const [start, setStart] = useState(first);
  const [paper, setPaper] = useState(() => {
    const kept = unsaved.get(name);
    // Payments and the state are not changed here, but may have changed since
    return kept && saved ? { ...kept, payments: saved.payments, status: saved.status, business: saved.business } : (kept ?? start);
  });
  const [isTried, setTried] = useState(false);
  const [isSending, setSending] = useState(false);
  /** A new paper is in the list, and its own address is about to open */
  const [isStored, setStored] = useState(false);
  const { kind } = paper;
  const { one, path } = kinds[kind];
  const { business } = office;
  const wasSent = !!saved && saved.status !== "draft";
  const isChanged = JSON.stringify(paper) !== JSON.stringify(start);
  const problems = isTried ? problemsOf(paper, office) : {};

  const change = (part: Partial<Paper>) => {
    const next = { ...paper, ...part };
    unsaved.set(name, next);
    setPaper(next);
  };
  const forget = () => unsaved.delete(name);
  useLeaveGuard(isChanged, forget);

  /** Returns whether it worked. Otherwise the fields say what is missing. */
  const save = () => {
    if (saved && !isChanged) {
      onDone?.();
      return true;
    }
    if (Object.keys(problemsOf(paper, office)).length) {
      setTried(true);
      window.setTimeout(() => {
        const field = document.querySelector<HTMLElement>("[aria-invalid=true], [data-problem]");
        field?.scrollIntoView({ block: "center" });
        field?.focus({ preventScroll: true });
      });
      return false;
    }
    const next: Paper = {
      ...paper,
      number: paper.number.trim(),
      items: paper.items.filter((item) => !isEmptyItem(item)),
      ...(!wasSent && !business.gstin && { taxRate: 0 }),
    };
    const note = `${saved ? "Changed" : "Wrote"} the ${one} ${next.number}`;
    changeOffice(
      "papers",
      (now) =>
        // "Save" may be pressed twice before the address of a new paper opens
        now.some(({ id }) => id === next.id)
          ? now.map((entry) =>
              entry.id === next.id ? withBusiness({ ...next, payments: entry.payments, status: entry.status, business: entry.business }, business) : entry,
            )
          : [withBusiness(next, business), ...now],
      note,
    );
    if (next.number !== saved?.number) changeOffice("business", (now) => counterAfter(next, now), note);
    if (!saved) {
      // Somebody who came from an enquiry, or was deleted since
      if (!office.clients.some(({ id }) => id === next.client.id))
        changeOffice("clients", (now) => (now.some(({ id }) => id === next.client.id) ? now : [...now, next.client]), note);
      if (leadId)
        changeOffice(
          "leads",
          (now) =>
            now.map((lead) =>
              lead.id === leadId ? { ...lead, clientId: lead.clientId ?? next.client.id, status: isEarly(lead.status) ? "quoted" : lead.status } : lead,
            ),
          note,
        );
      if (next.quoteId)
        changeOffice(
          "papers",
          (now) => now.map((entry) => (entry.id === next.quoteId && entry.status !== "declined" ? { ...entry, status: "accepted" } : entry)),
          note,
        );
    }
    forget();
    setStart(next);
    setPaper(next);
    setTried(false);
    toast(`${kinds[kind].name} saved.`);
    setStored(true);
    if (!saved) router.replace(`${path}/${next.id}`);
    onDone?.();
    return true;
  };

  const markSent = () => {
    if (!save()) return;
    changeOffice(
      "papers",
      (now) => now.map((entry) => (entry.id === paper.id ? withBusiness({ ...entry, status: "sent" }, business) : entry)),
      `Marked the ${one} ${paper.number} as sent`,
    );
    toast(`Marked as sent.`);
  };
  const remove = async () => {
    const yes = await confirm({
      title: `Delete this draft?`,
      text: `The ${one} ${paper.number} is deleted. This cannot be undone.`,
      action: "Delete",
      isDangerous: true,
    });
    if (!yes) return;
    forget();
    changeOffice("papers", (now) => now.filter(({ id }) => id !== paper.id), `Deleted the draft ${paper.number}`);
    toast("Draft deleted.");
    router.replace(path);
  };
  const discard = async () => {
    const yes = await confirm({ title: "Discard the changes?", text: "Everything goes back to how it was saved.", action: "Discard", isDangerous: true });
    if (!yes) return;
    forget();
    setPaper(start);
    setTried(false);
    onDone?.();
  };

  const isDraft = !!saved && !wasSent;
  return (
    <Page
      title={saved ? `${kinds[kind].name} ${saved.number}` : `New ${one}`}
      text={isDraft ? "A draft. Clients see it only when you send it." : undefined}
      actions={
        isDraft && (
          <>
            <Btn tone="outline" icon={Printer} onClick={() => save() && router.push(`${path}/${paper.id}/print`)}>
              Print or save as PDF
            </Btn>
            <Btn tone="outline" icon={MessageCircle} onClick={() => save() && setSending(true)}>
              Send by WhatsApp
            </Btn>
            <Btn tone="outline" icon={Check} onClick={markSent}>
              Mark as sent
            </Btn>
          </>
        )
      }
    >
      {wasSent && <Notice>This {one} has been sent. What you save here will differ from the copy that your client has, so send it again.</Notice>}
      <MissingDetails paper={paper} />
      <div className="grid items-start gap-5 md:grid-cols-2">
        <ClientPanel paper={paper} onChange={change} error={problems.client} isNew={!saved} />
        <NumberPanel paper={paper} onChange={change} problems={problems} isNew={!saved} />
      </div>
      <PaperItems items={paper.items} onChange={(items) => change({ items })} error={problems.items} />
      <div className="grid items-start gap-5 md:grid-cols-2">
        <SumFields paper={paper} onChange={change} />
        <Sums paper={paper} />
      </div>
      <Panel title="Text at the end">
        <div className="grid gap-4 md:grid-cols-2">
          <TextArea label="Notes" rows={4} value={paper.notes} onChange={(notes) => change({ notes })} />
          <TextArea label="Terms" rows={4} value={paper.terms} onChange={(terms) => change({ terms })} />
        </div>
      </Panel>
      {isDraft && (
        <div className="flex flex-wrap gap-2">
          <BtnLink href={`${path}/new?from=${paper.id}`} tone="outline" icon={Copy}>
            Copy
          </BtnLink>
          <Btn tone="warn" icon={Trash2} onClick={remove}>
            Delete the draft
          </Btn>
        </div>
      )}
      {(isChanged || !isDraft) && (
        <SaveBar
          total={totalsOf(paper, business).total}
          note={isChanged || !(saved || isStored) ? "Not saved yet" : "Nothing changed yet"}
          problem={Object.values(problems)[0]}
          onSave={save}
          onDiscard={isChanged ? discard : wasSent ? onDone : undefined}
          discardLabel={isChanged ? "Discard" : "Back"}
        />
      )}
      {isSending && saved && <SendSheet paper={saved} onClose={() => setSending(false)} />}
    </Page>
  );
}

const isEarly = (status: string) => status === "new" || status === "talking";

/** Stays at the bottom of the screen while there is something to save */
const SaveBar = ({
  total,
  note,
  problem,
  onSave,
  onDiscard,
  discardLabel,
}: {
  total: number;
  note: string;
  problem?: string;
  onSave: () => void;
  onDiscard?: () => void;
  discardLabel: string;
}) => (
  <div className="sticky bottom-3 z-10 flex items-center gap-x-2 gap-y-3 rounded-[20px] bg-ink-500 py-3 pr-3 pl-5 text-white shadow-[0_10px_40px_rgba(6,25,26,0.3)] max-sm:pl-4 max-sm:has-[[data-long]]:flex-wrap">
    <p data-long={problem ? "" : undefined} className="min-w-0 grow leading-tight max-sm:data-long:w-full">
      <span className="block text-[1.125rem] font-bold tracking-[-0.02em] tabular-nums">{money(total)}</span>
      <span role="status" className={`text-[0.8125rem] ${problem ? "font-medium text-[#ffb4ab]" : "text-ink-200"}`}>
        {problem ?? note}
      </span>
    </p>
    {onDiscard && (
      <Btn className="bg-white/12! text-white! hover:bg-white/20! max-sm:px-4!" onClick={onDiscard}>
        {discardLabel}
      </Btn>
    )}
    <Btn tone="accent" icon={Save} className="max-sm:px-4!" onClick={onSave}>
      Save
    </Btn>
  </div>
);
