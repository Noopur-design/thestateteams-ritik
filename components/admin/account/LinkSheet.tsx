"use client";

import { MessageCircle } from "lucide-react";
import { Btn, BtnLink, moment, Sheet, TextInput } from "@/components/admin/ui";
import { CopyBtn } from "./fields";
import type { Member } from "./TeamList";

/** `path` is missing when the link went out by email */
export type NewLink = { path?: string; expiresAt: string };

/** Without an email service, the owner passes the link on. It is shown only this once. */
export function LinkSheet({ person, link, onClose }: { person: Member; link: NewLink; onClose: () => void }) {
  const address = location.origin + link.path;
  const message = person.hasPassword
    ? `Hello ${person.name}, here you can choose a new password for the ClipBomber panel: ${address}`
    : `Hello ${person.name}, here is your account for the ClipBomber panel. Open the link and choose a password: ${address}`;
  return (
    <Sheet
      title={person.hasPassword ? "Link for a new password" : `${person.name} is invited`}
      isOpen
      onClose={onClose}
      size="sm"
      footer={
        <Btn tone="main" onClick={onClose}>
          Done
        </Btn>
      }
    >
      <div className="grid gap-4">
        <p className="text-[0.9375rem] leading-normal text-pretty">
          Send this link to {person.name}, and to nobody else: whoever opens it first gets the account. You see it only now. It works once, until{" "}
          {moment(link.expiresAt)}.
        </p>
        <TextInput label="Link" readOnly value={address} onChange={() => undefined} onFocus={(event) => event.target.select()} />
        <div className="flex flex-wrap gap-2">
          <CopyBtn text={address} label="Copy the link" />
          <BtnLink tone="outline" icon={MessageCircle} href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">
            Send by WhatsApp
          </BtnLink>
        </div>
      </div>
    </Sheet>
  );
}
