"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Skeleton } from "@/components/ui/Skeleton";
import { Btn, Panel, Sheet, Tag } from "@/components/admin/ui";
import { api } from "@/lib/admin/api";
import { CodeInput } from "./CodeStep";
import { Note, PasswordInput, Username } from "./fields";
import { SecondStepSetup } from "./SecondStepSetup";
import { useSend } from "./useSend";

type State = { isOn: boolean; codesLeft: number };

export function SecondStepPanel() {
  const { me, toast } = useAdmin();
  const [state, setState] = useState<State | null>(null);
  const [open, setOpen] = useState<"setup" | "off" | null>(null);
  const { send, problem } = useSend();
  const load = useCallback(() => send(async () => setState((await api<State>("auth/mfa")).data)), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => void load(), [load]);
  const close = () => {
    setOpen(null);
    void load();
  };
  return (
    <Panel title="Second step of the login" actions={state && <Tag tone={state.isOn ? "good" : "warn"}>{state.isOn ? "On" : "Off"}</Tag>}>
      <div className="grid gap-4">
        <p className="text-[0.9375rem] leading-normal text-pretty text-ink-300">
          After the password, the login asks for a code from your phone. So a stolen password alone opens nothing.
          {me.role === "owner" && " Owners always need it."}
        </p>
        <Note>{problem}</Note>
        {!state && !problem && <Skeleton className="c-skeleton-late h-11 w-44 rounded-full" />}
        {state?.isOn && (
          <p className="text-[0.9375rem] leading-normal text-pretty">
            {state.codesLeft} of your 10 recovery codes {state.codesLeft === 1 ? "is" : "are"} left.
            {state.codesLeft < 4 && " Set up the app again to get new ones."}
          </p>
        )}
        {state && (
          <div className="flex flex-wrap gap-2">
            <Btn tone={state.isOn ? "outline" : "main"} onClick={() => setOpen("setup")}>
              {state.isOn ? "Set up again or move to another phone" : "Set it up"}
            </Btn>
            {state.isOn && me.role !== "owner" && (
              <Btn tone="warn" onClick={() => setOpen("off")}>
                Switch off
              </Btn>
            )}
          </div>
        )}
      </div>
      <Sheet title="Set up the second step" isOpen={open === "setup"} onClose={close} size="sm">
        <SecondStepSetup
          email={me.email}
          onDone={() => {
            close();
            toast("The second step is on. Your other devices were logged out.");
          }}
        />
      </Sheet>
      <SwitchOff
        isOpen={open === "off"}
        onClose={() => setOpen(null)}
        onDone={() => {
          close();
          toast("The second step is off.");
        }}
      />
    </Panel>
  );
}

function SwitchOff({ isOpen, onClose, onDone }: { isOpen: boolean; onClose: () => void; onDone: () => void }) {
  const { me } = useAdmin();
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const { isBusy, send, fields, problem } = useSend();
  const submit = async () => {
    if (!(await send(() => api("auth/mfa/disable", { method: "POST", body: { code, password } })))) return;
    setCode("");
    setPassword("");
    onDone();
  };
  return (
    <Sheet
      title="Switch off the second step?"
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn type="submit" form="switch-off" tone="danger" disabled={isBusy}>
            Switch off
          </Btn>
        </>
      }
    >
      <form
        id="switch-off"
        noValidate
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <p className="text-[0.9375rem] leading-normal text-pretty text-ink-300">After this, your password alone opens your account.</p>
        <CodeInput value={code} onChange={setCode} error={fields.code} />
        <Username email={me.email} />
        <PasswordInput label="Your password" name="password" value={password} onChange={setPassword} error={fields.password} />
        <Note>{problem}</Note>
      </form>
    </Sheet>
  );
}
