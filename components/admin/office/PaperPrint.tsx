"use client";

import { ArrowLeft, Check, FileText, Printer } from "lucide-react";
import { useEffect } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { SaveState } from "@/components/admin/SaveState";
import { Btn, BtnLink, Empty } from "@/components/admin/ui";
import { kinds, withBusiness } from "./papers";
import { MissingDetails } from "./parts";
import { FitSheet, PaperSheet } from "./PaperSheet";

/** Only the sheet is printed. Every page has the same margins, and says which one it is where the browser can do that. */
const printStyles = (name: string) => `
@page {
  size: A4;
  margin: 14mm 14mm 16mm;
  @bottom-left { content: "${name.replace(/[^\w /.-]/g, "")}"; font: 9pt sans-serif; color: #566a6b; }
  @bottom-right { content: counter(page) " / " counter(pages); font: 9pt sans-serif; color: #566a6b; }
}
@media print {
  html, body { background: #fff !important; scrollbar-gutter: auto; }
  body { display: block !important; min-height: 0 !important; }
  /* The short messages of the panel, e.g. "Payment saved" */
  [role="status"] { display: none !important; }
}`;

/** One quotation or invoice on a sheet of A4 */
export function PaperPrint({ id }: { id: string }) {
  const { office, changeOffice, toast, me, saving } = useAdmin();
  // A number may be taken already, and only the server knows
  const isSaved = !saving || saving.state === "saved";
  const paper = office.papers.find((entry) => entry.id === id);
  const name = paper && `${kinds[paper.kind].name} ${paper.number}`;

  // Browsers take the name of the PDF from the title
  useEffect(() => {
    if (!name) return;
    const before = document.title;
    document.title = name.replace(/\//g, "-");
    return () => {
      document.title = before;
    };
  }, [name]);

  if (!paper || !name)
    return (
      <div className="p-6">
        <Empty
          icon={FileText}
          title="This paper does not exist"
          text="It may have been deleted, or it was made in another browser."
          action={<BtnLink href="/admin/invoices">All invoices</BtnLink>}
        />
      </div>
    );

  const { one, path } = kinds[paper.kind];
  const markSent = async () => {
    const isDone = await changeOffice(
      "papers",
      (now) => now.map((entry) => (entry.id === id ? withBusiness({ ...entry, status: "sent" }, office.business) : entry)),
      `Marked the ${one} ${paper.number} as sent`,
    );
    if (isDone) toast("Marked as sent.");
  };
  return (
    <main className="min-h-dvh bg-neutral-500 print:min-h-0 print:bg-white">
      <style>{printStyles(paper.number)}</style>
      <div className="sticky top-0 z-10 bg-white px-4 py-3 shadow-[0_1px_0_rgba(13,46,48,0.12)] print:hidden">
        <div className="mx-auto flex max-w-[794px] flex-wrap items-center gap-2">
          <BtnLink href={`${path}/${paper.id}`} icon={ArrowLeft}>
            Back
          </BtnLink>
          <span className="grow" />
          {!isSaved && <SaveState />}
          {paper.status === "draft" && me.role !== "viewer" && (
            <Btn tone="outline" icon={Check} onClick={() => void markSent()}>
              Mark as sent
            </Btn>
          )}
          <Btn tone="main" icon={Printer} disabled={!isSaved} onClick={() => window.print()}>
            Print
          </Btn>
          <p className="w-full text-[0.875rem] leading-snug text-ink-300">
            For a PDF, press Print and choose “Save as PDF” in place of a printer. On an iPad or iPhone, use the share button of the print window.
          </p>
        </div>
      </div>
      <div className="mx-auto grid max-w-[826px] gap-4 p-4 print:block print:max-w-none print:p-0">
        <div className="print:hidden">
          <MissingDetails paper={paper} />
        </div>
        {/* The share menu of a browser can print without our button */}
        {!isSaved && <p className="hidden text-[1.25rem] font-bold print:block">This is not saved yet. Do not send it.</p>}
        <FitSheet>
          <PaperSheet paper={paper} />
        </FitSheet>
      </div>
    </main>
  );
}
