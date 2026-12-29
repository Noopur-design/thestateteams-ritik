"use client";

import { Pencil, Trash2, UserPlus, Users } from "lucide-react";
import { useState, type ReactNode } from "react";
import { ListSkeleton } from "@/components/admin/skeletons";
import { roles } from "@/components/admin/system/roles";
import { Btn, Empty, IconBtn, Page, Panel, SearchInput, Tag } from "@/components/admin/ui";
import type { TeamMember } from "@/lib/admin/types";

/** `hasPassword` is false until the invitation was opened. The demo has no invitations. */
export type Member = TeamMember & { hasPassword?: boolean; hasMfa?: boolean };
type Props = {
  text: string;
  /** Null while it is being read */
  team: Member[] | null;
  ownId: string;
  note?: ReactNode;
  /** Only after it could not be read */
  onRetry?: () => void;
  onAdd: () => void;
  onEdit: (member: Member) => void;
  onRemove: (member: Member) => void;
  children: ReactNode;
};

/** The team screen, the same with and without a database */
export function TeamList({ text, team, ownId, note, onRetry, onAdd, onEdit, onRemove, children }: Props) {
  const [search, setSearch] = useState("");
  const words = search.trim().toLowerCase();
  const found = team?.filter(({ name, email, role }) => `${name} ${email} ${role}`.toLowerCase().includes(words));
  return (
    <Page
      title="Team"
      text={text}
      actions={
        <Btn tone="main" icon={UserPlus} disabled={!team} onClick={onAdd}>
          Add a person
        </Btn>
      }
    >
      {note}
      <Panel>
        {team && team.length > 6 && (
          <div className="mb-4 flex">
            <SearchInput label="Search by name, email or role" value={search} onChange={setSearch} />
          </div>
        )}
        {!found ? (
          onRetry ? (
            <Btn onClick={onRetry}>Try again</Btn>
          ) : (
            <ListSkeleton />
          )
        ) : found.length ? (
          <ul className="grid list-none divide-y divide-ink-500/10 p-0">
            {found.map((member) => (
              <li key={member.id} className="flex items-center gap-3 py-3.5 first:pt-0 last:pb-0 sm:gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[1.0625rem] font-semibold text-accent-deep max-xs:hidden"
                >
                  {member.name.trim()[0]?.toUpperCase()}
                </span>
                <div className="min-w-0 grow">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-[1rem] leading-snug font-semibold break-words">{member.name}</span>
                    <Tag tone={member.role === "owner" ? "dark" : "plain"}>{roles[member.role].name}</Tag>
                    {!member.isActive && <Tag tone="warn">Switched off</Tag>}
                    {member.isActive && member.hasPassword === false && <Tag tone="warn">Invited</Tag>}
                    {member.id === ownId && <Tag tone="good">You</Tag>}
                    {member.isExample && <Tag>Example</Tag>}
                  </p>
                  <p className="mt-0.5 truncate text-[0.875rem] text-ink-300">{member.email}</p>
                </div>
                <div className="flex gap-1.5">
                  <IconBtn icon={Pencil} label={`Change ${member.name}`} onClick={() => onEdit(member)} />
                  {member.id !== ownId && <IconBtn icon={Trash2} label={`Remove ${member.name}`} tone="warn" onClick={() => onRemove(member)} />}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty
            icon={Users}
            title="Nobody found"
            text="Try another name, email address or role."
            action={
              <Btn tone="outline" onClick={() => setSearch("")}>
                Show everybody
              </Btn>
            }
          />
        )}
      </Panel>
      <Panel title="What each role may do">
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {Object.entries(roles).map(([id, { name, text }]) => (
            <div key={id}>
              <dt className="text-[0.9375rem] font-semibold">{name}</dt>
              <dd className="mt-0.5 text-[0.875rem] leading-normal text-pretty text-ink-300">{text}</dd>
            </div>
          ))}
        </dl>
      </Panel>
      {children}
    </Page>
  );
}
