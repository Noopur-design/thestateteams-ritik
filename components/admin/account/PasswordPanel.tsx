"use client";

import { useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Panel } from "@/components/admin/ui";
import { api } from "@/lib/admin/api";
import { Note, PasswordInput, Username } from "./fields";
import { useSend } from "./useSend";

export function PasswordPanel() {
  const { me, toast } = useAdmin();
  const [password, setPassword] = useState("");
  const [next, setNext] = useState("");
  const { isBusy, send, fields, problem } = useSend();
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!(await send(() => api("auth/password", { method: "POST", body: { password, next } })))) return;
    setPassword("");
    setNext("");
    toast("Your password was changed. Your other devices were logged out.");
  };
  return (
    <Panel title="Password">
      <form onSubmit={submit} noValidate className="grid gap-4">
        <Username email={me.email} />
        <PasswordInput label="Current password" name="password" value={password} onChange={setPassword} error={fields.password} />
        <PasswordInput label="New password" name="new-password" isNew value={next} onChange={setNext} error={fields.next} />
        <Note>{problem}</Note>
        <Btn type="submit" tone="main" disabled={isBusy} className="justify-self-start">
          {isBusy ? "One moment …" : "Change the password"}
        </Btn>
      </form>
    </Panel>
  );
}
