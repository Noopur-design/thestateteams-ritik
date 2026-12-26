"use client";

import { Pencil, Trash2, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Empty, IconBtn, newId, Page, Panel, SearchInput, Tag } from "@/components/admin/ui";
import type { TeamMember } from "@/lib/admin/types";
import { MemberSheet } from "./MemberSheet";
import { isActiveOwner, roles } from "./roles";
import { useCanChange } from "./useCanChange";

/** The account that the demo is opened with */
const OWN_ID = "demo";

export function TeamPage() {
  const { team, changeTeam, confirm, toast } = useAdmin();
  const canChange = useCanChange();
  const [search, setSearch] = useState("");
  const [edited, setEdited] = useState<TeamMember | null>(null);

  const words = search.trim().toLowerCase();
  const found = team.filter(({ name, email, role }) => `${name} ${email} ${role}`.toLowerCase().includes(words));

  const save = (member: TeamMember) => {
    const isNew = !team.some(({ id }) => id === member.id);
    const next = isNew ? [...team, member] : team.map((entry) => (entry.id === member.id ? member : entry));
    changeTeam(next, isNew ? `Added ${member.name} to the team` : `Changed ${member.name} in the team`);
    setEdited(null);
  };
  const remove = async (member: TeamMember) => {
    if (!canChange()) return;
    const next = team.filter(({ id }) => id !== member.id);
    if (!next.some(isActiveOwner)) return toast("The last active owner cannot be removed.", "bad");
    const yes = await confirm({
      title: `Remove ${member.name}?`,
      text: "The account disappears from the list. What it did stays in the history.",
      action: "Remove",
      isDangerous: true,
    });
    if (yes) changeTeam(next, `Removed ${member.name} from the team`);
  };
  const add = () => canChange() && setEdited({ id: newId(), name: "", email: "", role: "editor", isActive: true });

  return (
    <Page
      title="Team"
      text="Real accounts with passwords need the database, so this list only shows how it will work. To see the panel as another role, log out and choose the role on the login page."
      actions={
        <Btn tone="main" icon={UserPlus} onClick={add}>
          Add a person
        </Btn>
      }
    >
      <Panel>
        {team.length > 6 && (
          <div className="mb-4 flex">
            <SearchInput label="Search by name, email or role" value={search} onChange={setSearch} />
          </div>
        )}
        {found.length ? (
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
                    {member.id === OWN_ID && <Tag tone="good">You</Tag>}
                    {member.isExample && <Tag>Example</Tag>}
                  </p>
                  <p className="mt-0.5 truncate text-[0.875rem] text-ink-300">{member.email}</p>
                </div>
                <div className="flex gap-1.5">
                  <IconBtn icon={Pencil} label={`Change ${member.name}`} onClick={() => canChange() && setEdited(member)} />
                  {member.id !== OWN_ID && <IconBtn icon={Trash2} label={`Remove ${member.name}`} tone="warn" onClick={() => void remove(member)} />}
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
      {edited && <MemberSheet key={edited.id} member={edited} team={team} onSave={save} onClose={() => setEdited(null)} />}
    </Page>
  );
}
