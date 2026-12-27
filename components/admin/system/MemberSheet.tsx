"use client";

import { useState, type ReactNode } from "react";
import type { Member } from "@/components/admin/account/TeamList";
import { Note } from "@/components/admin/account/fields";
import { useSend } from "@/components/admin/account/useSend";
import { Btn, Select, Sheet, TextInput, Toggle } from "@/components/admin/ui";
import type { Role } from "@/lib/admin/types";
import { checkEmail } from "./checks";
import { isActiveOwner, roles } from "./roles";

type Props = {
  member: Member;
  team: Member[];
  /** With accounts: a person is invited first, and an address stays as it is */
  isLive?: boolean;
  /** What the server refuses is shown in the window, which then stays open */
  onSave: (member: Member) => unknown;
  onClose: () => void;
  children?: ReactNode;
};

/** Adds a person or changes one */
export function MemberSheet({ member, team, isLive, onSave, onClose, children }: Props) {
  const [draft, setDraft] = useState(member);
  const [isChecked, setChecked] = useState(false);
  const { isBusy, send, fields, problem } = useSend();
  const edit = (patch: Partial<Member>) => setDraft((now) => ({ ...now, ...patch }));
  const isNew = !team.some(({ id }) => id === member.id);

  const email = draft.email.trim().toLowerCase();
  const isKnown = team.some((other) => other.id !== member.id && other.email.toLowerCase() === email);
  const nameError = draft.name.trim() ? undefined : "Please write a name.";
  const emailError = !email ? "Please write an email address." : isKnown ? "Somebody in the team already has this address." : checkEmail(email);
  // Somebody always has to be able to open everything
  const roleError = [...team.filter(({ id }) => id !== member.id), draft].some(isActiveOwner) ? undefined : "At least one active owner has to stay.";
  const save = () => {
    setChecked(true);
    if (!nameError && !emailError && !roleError) void send(async () => onSave({ ...draft, name: draft.name.trim(), email }));
  };

  return (
    <Sheet
      title={isNew ? "Add a person" : `Change ${member.name}`}
      isOpen
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn tone="main" onClick={save} disabled={isBusy}>
            {!isNew ? "Save" : isLive ? "Invite" : "Add"}
          </Btn>
        </>
      }
    >
      <div className="grid gap-4">
        <TextInput
          label="Name"
          autoComplete="off"
          value={draft.name}
          onChange={(name) => edit({ name })}
          error={isChecked ? (nameError ?? fields.name) : undefined}
        />
        <TextInput
          label="Email"
          type="email"
          autoComplete="off"
          disabled={isLive && !isNew}
          hint={isLive && !isNew ? "For another address, remove this person and add them again." : undefined}
          value={draft.email}
          onChange={(next) => edit({ email: next })}
          error={isChecked ? (emailError ?? fields.email) : undefined}
        />
        <Select
          label="Role"
          hint={roles[draft.role].text}
          error={roleError}
          options={(Object.keys(roles) as Role[]).map((value) => ({ value, label: roles[value].name }))}
          value={draft.role}
          onChange={(role) => edit({ role })}
        />
        {!(isLive && isNew) && (
          <Toggle
            label="Active"
            hint="Without this, the person stays in the list but cannot log in."
            checked={draft.isActive}
            onChange={(isActive) => edit({ isActive })}
          />
        )}
        <Note>{problem}</Note>
        {children}
      </div>
    </Sheet>
  );
}
