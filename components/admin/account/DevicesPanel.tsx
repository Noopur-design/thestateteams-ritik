"use client";

import { LogOut } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { ListSkeleton } from "@/components/admin/skeletons";
import { Btn, moment, Panel, Tag } from "@/components/admin/ui";
import { api } from "@/lib/admin/api";
import { Note } from "./fields";
import { useSend } from "./useSend";

type Device = { id: string; device: string; createdAt: string; lastSeenAt: string; isCurrent: boolean };

export function DevicesPanel() {
  const { toast } = useAdmin();
  const [devices, setDevices] = useState<Device[] | null>(null);
  const { isBusy, send, problem } = useSend();
  const read = useCallback(async () => setDevices((await api<Device[]>("auth/sessions")).data), []);
  useEffect(() => void send(read), [read]); // eslint-disable-line react-hooks/exhaustive-deps
  const end = async (id?: string) => {
    const isDone = await send(async () => {
      await api(id ? `auth/sessions/${id}` : "auth/sessions", { method: "DELETE" });
      await read();
    });
    if (isDone) toast(id ? "This device was logged out." : "All other devices were logged out.");
  };
  return (
    <Panel
      title="Where you are logged in"
      text="If you do not know a device, log it out and change your password."
      actions={
        devices &&
        devices.length > 1 && (
          <Btn size="sm" tone="outline" disabled={isBusy} onClick={() => void end()}>
            Log out all others
          </Btn>
        )
      }
    >
      <Note>{problem}</Note>
      {!devices && !problem && <ListSkeleton rows={2} />}
      <ul className="grid list-none divide-y divide-ink-500/10 p-0">
        {devices?.map(({ id, device, createdAt, lastSeenAt, isCurrent }) => (
          <li key={id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-[1rem] leading-snug font-semibold">
                {device}
                {isCurrent && <Tag tone="good">This device</Tag>}
              </p>
              <p className="mt-0.5 text-[0.875rem] leading-normal text-ink-300">
                Since {moment(createdAt)}, last used {moment(lastSeenAt)}
              </p>
            </div>
            {!isCurrent && (
              <Btn size="sm" icon={LogOut} disabled={isBusy} onClick={() => void end(id)}>
                Log out
              </Btn>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
