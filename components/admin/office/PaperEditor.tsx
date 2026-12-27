"use client";

import { Check, Copy, MessageCircle, Printer, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, BtnLink, Page, Panel, TextArea } from "@/components/admin/ui";
import { money, totalsOf } from "@/lib/admin/money";
import { isSame } from "@/lib/admin/site-state";
import type { Paper } from "@/lib/admin/types";
import { PaperItems } from "./PaperItems";
import { ClientPanel, NumberPanel, SumFields, Sums } from "./PaperPanels";
import { isEmptyItem, kinds, problemsOf, withBusiness } from "./papers";
import { MissingDetails, Notice } from "./parts";
import { SendSheet } from "./SendSheet";
import { useLeaveGuard } from "./useLeaveGuard";

/** What was typed but not saved. With it, the back button of the browser loses nothing. */
const unsaved = new Map<string, { paper: Paper; start: Paper }>();

/** What this form can change. Payments and the state have their own buttons, and the server says when it was made. */
const ownPart = ({ payments: _payments, status: _status, business: _business, createdAt: _createdAt, ...own }: Paper) => own;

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
  /** The paper when somebody began to type here */
  const [start, setStart] = useState(() => unsaved.get(name)?.start ?? first());
  const [paper, setPaper] = useState(() => {
    const kept = unsaved.get(name)?.paper;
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
  const isChanged = !isSame(ownPart(paper), ownPart(start));
  // Somebody else has saved this paper meanwhile
  const isOutdated = !!saved && !isSame(ownPart(saved), ownPart(start));
  if (isOutdated && !isChanged) {
    setStart(saved);
    setPaper(saved);
  }
  const problems = isTried ? problemsOf(paper, office) : {};

  const change = (part: Partial<Paper>) => {
    const next = { ...paper, ...part };
    unsaved.set(name, { paper: next, start });
    setPaper(next);
  };
  const forget = () => unsaved.delete(name);
  useLeaveGuard(isChanged, forget);

  /** Returns whether it worked. Otherwise the fields say what is missing. */
  const save = async () => {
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
    if (isOutdated) {
      const yes = await confirm({
        title: `Somebody else changed this ${one}`,
        text: "They saved it while you were writing. If you go on, your version replaces theirs. To see theirs, cancel and discard your changes.",
        action: "Replace their version",
        isDangerous: true,
      });
      if (!yes) return false;
    }
    const next: Paper = {
      ...paper,
      number: paper.number.trim(),
      items: paper.items.filter((item) => !isEmptyItem(item)),
      ...(!wasSent && !business.gstin && { taxRate: 0 }),
    };
    const note = `${saved ? "Changed" : "Wrote"} the ${one} ${next.number}`;
    // Somebody who came from an enquiry, or was deleted since
    if (!saved && !office.clients.some(({ id }) => id === next.client.id))
      void changeOffice("clients", (now) => (now.some(({ id }) => id === next.client.id) ? now : [...now, next.client]), note);
    void changeOffice(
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
    if (!saved) {
      if (leadId)
        void changeOffice(
          "leads",
          (now) =>
            now.map((lead) =>
              lead.id === leadId ? { ...lead, clientId: lead.clientId ?? next.client.id, status: isEarly(lead.status) ? "quoted" : lead.status } : lead,
            ),
          note,
        );
      if (next.quoteId)
        void changeOffice(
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

  const markSent = async () => {
    if (!(await save())) return;
    const isDone = await changeOffice(
      "papers",
      (now) => now.map((entry) => (entry.id === paper.id ? withBusiness({ ...entry, status: "sent" }, business) : entry)),
      `Marked the ${one} ${paper.number} as sent`,
    );
    if (isDone) toast("Marked as sent.");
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
    void changeOffice("papers", (now) => now.filter(({ id }) => id !== paper.id), `Deleted the draft ${paper.number}`);
    toast("Draft deleted.");
    router.replace(path);
  };
  const discard = async () => {
    const yes = await confirm({ title: "Discard the changes?", text: "Everything goes back to how it was saved.", action: "Discard", isDangerous: true });
    if (!yes) return;
    forget();
    setStart(saved ?? start);
    setPaper(saved ?? start);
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
            <Btn tone="outline" icon={Printer} onClick={async () => (await save()) && router.push(`${path}/${paper.id}/print`)}>
              Print or save as PDF
            </Btn>
            <Btn tone="outline" icon={MessageCircle} onClick={async () => (await save()) && setSending(true)}>
              Send by WhatsApp
            </Btn>
            <Btn tone="outline" icon={Check} onClick={() => void markSent()}>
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
          onSave={() => void save()}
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
