"use client";

import { useState } from "react";
import { LiveTeam } from "@/components/admin/account/LiveTeam";
import { TeamList } from "@/components/admin/account/TeamList";
import { useAdmin } from "@/components/admin/AdminProvider";
import { newId } from "@/components/admin/ui";
import type { TeamMember } from "@/lib/admin/types";
import { MemberSheet } from "./MemberSheet";
import { isActiveOwner } from "./roles";
import { useCanChange } from "./useCanChange";

/** The account that the demo is opened with */
const OWN_ID = "demo";

export function TeamPage() {
  return useAdmin().isLive ? <LiveTeam /> : <DemoTeam />;
}

function DemoTeam() {
  const { team, changeTeam, confirm, toast } = useAdmin();
  const canChange = useCanChange();
  const [edited, setEdited] = useState<TeamMember | null>(null);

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
    <TeamList
      text="Real accounts with passwords need the database, so this list only shows how it will work. To see the panel as another role, log out and choose the role on the login page."
      team={team}
      ownId={OWN_ID}
      onAdd={add}
      onEdit={(member) => canChange() && setEdited(member)}
      onRemove={(member) => void remove(member)}
    >
      {edited && <MemberSheet key={edited.id} member={edited} team={team} onSave={save} onClose={() => setEdited(null)} />}
    </TeamList>
  );
}
