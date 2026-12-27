"use client";

import { Copy, MessageCircle, Printer } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, BtnLink, Sheet, TextArea } from "@/components/admin/ui";
import type { Paper } from "@/lib/admin/types";
import { chatLink, fullNumber } from "./contact";
import { kinds, messageFor, withBusiness } from "./papers";

/** The message for WhatsApp, which can be changed before it opens */
export function SendSheet({ paper, onClose }: { paper: Paper; onClose: () => void }) {
  const { office, changeOffice, toast, me } = useAdmin();
  const [text, setText] = useState(() => messageFor(paper, office.business));
  const { one, path } = kinds[paper.kind];
  const isDraft = paper.status === "draft";
  const number = fullNumber(paper.client.phone);

  const opened = () => {
    if (isDraft && me.role !== "viewer")
      void changeOffice(
        "papers",
        (now) => now.map((entry) => (entry.id === paper.id ? withBusiness({ ...entry, status: "sent" }, office.business) : entry)),
        `Sent the ${one} ${paper.number} by WhatsApp`,
      );
    onClose();
  };
  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => toast("Text copied."),
      () => toast("This browser does not let us copy. Select the text and copy it by hand.", "bad"),
    );

  return (
    <Sheet
      title={`Send the ${one} by WhatsApp`}
      isOpen
      onClose={onClose}
      footer={
        <>
          <Btn icon={Copy} onClick={copy}>
            Copy the text
          </Btn>
          <BtnLink href={chatLink(paper.client.phone, text)} target="_blank" tone="accent" icon={MessageCircle} onClick={opened}>
            {isDraft ? "Open WhatsApp and mark as sent" : "Open WhatsApp"}
          </BtnLink>
        </>
      }
    >
      <div className="grid gap-4">
        <TextArea label="Message" rows={10} value={text} onChange={setText} />
        <div className="grid gap-2 text-[0.9375rem] leading-normal text-pretty text-ink-300">
          <p>
            {number ? `It goes to +${number}.` : "This client has no phone number, so WhatsApp asks you which chat it is for."}
            {number && paper.client.isExample && " That is an invented number, so WhatsApp will not find anybody."}
          </p>
          <p>WhatsApp cannot take the PDF along. Save it first, then attach it in the chat.</p>
        </div>
        <BtnLink href={`${path}/${paper.id}/print`} icon={Printer} className="justify-self-start">
          Save the PDF
        </BtnLink>
      </div>
    </Sheet>
  );
}
