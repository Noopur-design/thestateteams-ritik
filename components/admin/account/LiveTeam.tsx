"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { MemberSheet } from "@/components/admin/system/MemberSheet";
import { useCanChange } from "@/components/admin/system/useCanChange";
import { Btn, newId } from "@/components/admin/ui";
import { api, apiAll } from "@/lib/admin/api";
import { Note } from "./fields";
import { LinkSheet, type NewLink } from "./LinkSheet";
import { TeamList, type Member } from "./TeamList";
import { useSend } from "./useSend";

type Made = { person: Member; link: NewLink };

/** The accounts on the server */
export function LiveTeam() {
  const { me, confirm, toast } = useAdmin();
  const canChange = useCanChange();
  const [team, setTeam] = useState<Member[] | null>(null);
  const [edited, setEdited] = useState<Member | null>(null);
  const [made, setMade] = useState<Made | null>(null);
  const { isBusy, send, problem } = useSend();

  // Like in the demo: whoever was there first stands first
  const read = useCallback(async () => setTeam((await apiAll<Member>("users")).reverse()), []);
  useEffect(() => void send(read), [read]); // eslint-disable-line react-hooks/exhaustive-deps

  const show = async (next: Made) => {
    setEdited(null);
    // With an email service there is nothing to copy
    if (next.link.path) setMade(next);
    else toast(`An email with the link is on its way to ${next.person.name}.`);
    await read();
  };
  /** The same key for every try, so a second one does not invite twice */
  const [key, setKey] = useState("");
  const save = async (member: Member) => {
    const before = team?.find(({ id }) => id === member.id);
    const { name, email, role, isActive } = member;
    if (!before) return show((await api<Made>("users", { method: "POST", key, body: { name, email, role } })).data);
    const changes = {
      ...(name !== before.name && { name }),
      ...(role !== before.role && { role }),
      ...(isActive !== before.isActive && { isActive }),
    };
    if (Object.keys(changes).length) await api(`users/${member.id}`, { method: "PATCH", body: changes });
    // The whole panel looks different with another role, so it is loaded again
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (member.id === me.id && changes.role) return location.assign("/admin");
    setEdited(null);
    toast(`${name} was saved.`);
    await read();
  };
  const add = () => {
    if (!canChange()) return;
    setKey(newId());
    setEdited({ id: newId(), name: "", email: "", role: "editor", isActive: true });
  };
  const remove = async (member: Member) => {
    if (!canChange()) return;
    const yes = await confirm({
      title: `Remove ${member.name}?`,
      text: "They are logged out everywhere at once and cannot come back. What they did stays in the history.",
      action: "Remove",
      isDangerous: true,
    });
    if (!yes) return;
    const isDone = await send(async () => {
      await api(`users/${member.id}`, { method: "DELETE" });
      await read();
    });
    if (isDone) toast(`${member.name} was removed.`);
  };
  const makeLink = async ({ id }: Member) => {
    setEdited(null);
    await send(async () => show((await api<Made>(`users/${id}/link`, { method: "POST", key: newId() })).data));
  };
  const removeSecondStep = async ({ id, name }: Member) => {
    setEdited(null);
    const yes = await confirm({
      title: `Switch off the second step of ${name}?`,
      text: "Do this only if they lost their phone and their recovery codes, and only if you are sure that it is them who asks. They are logged out everywhere.",
      action: "Switch off",
      isDangerous: true,
    });
    if (!yes) return;
    const isDone = await send(async () => {
      await api(`users/${id}/mfa`, { method: "DELETE" });
      await read();
    });
    if (isDone) toast(`${name} can log in with the password alone now.`);
  };

  const isOther = edited && edited.id !== me.id && team?.some(({ id }) => id === edited.id);
  return (
    <TeamList
      text="Who can open this panel, and what each person may do."
      team={team}
      ownId={me.id}
      note={<Note>{problem}</Note>}
      onRetry={problem ? () => void send(read) : undefined}
      onAdd={add}
      onEdit={(member) => canChange() && setEdited(member)}
      onRemove={(member) => void remove(member)}
    >
      {edited && (
        <MemberSheet key={edited.id} member={edited} team={team ?? []} isLive onSave={save} onClose={() => setEdited(null)}>
          {isOther && edited.isActive && (
            <div className="flex flex-wrap gap-2 border-t border-ink-500/10 pt-4">
              <Btn size="sm" disabled={isBusy} onClick={() => void makeLink(edited)}>
                {edited.hasPassword ? "Link for a new password" : "New link for the invitation"}
              </Btn>
              {edited.hasMfa && (
                <Btn size="sm" onClick={() => void removeSecondStep(edited)}>
                  Lost the phone
                </Btn>
              )}
            </div>
          )}
        </MemberSheet>
      )}
      {made && <LinkSheet person={made.person} link={made.link} onClose={() => setMade(null)} />}
    </TeamList>
  );
}
