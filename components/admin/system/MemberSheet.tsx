"use client";

import { useState } from "react";
import { Btn, Select, Sheet, TextInput, Toggle } from "@/components/admin/ui";
import type { Role, TeamMember } from "@/lib/admin/types";
import { checkEmail } from "./checks";
import { isActiveOwner, roles } from "./roles";

type Props = { member: TeamMember; team: TeamMember[]; onSave: (member: TeamMember) => void; onClose: () => void };

/** Adds a person or changes one */
export function MemberSheet({ member, team, onSave, onClose }: Props) {
  const [draft, setDraft] = useState(member);
  const [isChecked, setChecked] = useState(false);
  const edit = (patch: Partial<TeamMember>) => setDraft((now) => ({ ...now, ...patch }));
  const isNew = !team.some(({ id }) => id === member.id);

  const email = draft.email.trim().toLowerCase();
  const isKnown = team.some((other) => other.id !== member.id && other.email.toLowerCase() === email);
  const nameError = draft.name.trim() ? undefined : "Please write a name.";
  const emailError = !email ? "Please write an email address." : isKnown ? "Somebody in the team already has this address." : checkEmail(email);
  // Somebody always has to be able to open everything
  const roleError = [...team.filter(({ id }) => id !== member.id), draft].some(isActiveOwner) ? undefined : "At least one active owner has to stay.";
  const save = () => {
    setChecked(true);
    if (!nameError && !emailError && !roleError) onSave({ ...draft, name: draft.name.trim(), email });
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
          <Btn tone="main" onClick={save}>
            {isNew ? "Add" : "Save"}
          </Btn>
        </>
      }
    >
      <div className="grid gap-4">
        <TextInput label="Name" autoComplete="off" value={draft.name} onChange={(name) => edit({ name })} error={isChecked ? nameError : undefined} />
        <TextInput
          label="Email"
          type="email"
          autoComplete="off"
          value={draft.email}
          onChange={(next) => edit({ email: next })}
          error={isChecked ? emailError : undefined}
        />
        <Select
          label="Role"
          hint={roles[draft.role].text}
          error={roleError}
          options={(Object.keys(roles) as Role[]).map((value) => ({ value, label: roles[value].name }))}
          value={draft.role}
          onChange={(role) => edit({ role })}
        />
        <Toggle
          label="Active"
          hint="Without this, the person stays in the list but cannot log in."
          checked={draft.isActive}
          onChange={(isActive) => edit({ isActive })}
        />
      </div>
    </Sheet>
  );
}
