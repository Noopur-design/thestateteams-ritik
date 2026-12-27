"use client";

import { useState } from "react";
import { useIsOwnServer } from "@/components/admin/hosting";
import { Btn, TextInput } from "@/components/admin/ui";
import { api } from "@/lib/admin/api";
import { Note, PasswordInput } from "./fields";
import { LoginFrame } from "./LoginFrame";
import { useSend } from "./useSend";

/** Makes the first account, which is an owner. Shown while the database has no accounts. */
export function FirstSetup({ onDone }: { onDone: () => Promise<void> }) {
  const [draft, setDraft] = useState({ code: "", name: "", email: "", password: "" });
  const { isBusy, send, fields, problem } = useSend();
  const isOwnServer = useIsOwnServer();
  const field = (key: keyof typeof draft) => ({
    value: draft[key],
    error: fields[key],
    onChange: (value: string) => setDraft((now) => ({ ...now, [key]: value })),
  });
  const submit = () =>
    send(async () => {
      await api("auth/setup", { method: "POST", body: draft });
      await onDone();
    });
  return (
    <LoginFrame
      title="Welcome to your panel"
      text="The database is connected. Now make the first account. It is the owner and may do everything."
      onSubmit={submit}
    >
      <TextInput
        label="Setup code"
        name="setup-code"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        hint={
          isOwnServer
            ? "It was shown at the end of the installation. On the server, “clipbomber secrets” shows it again."
            : "It is in the settings of the hosting, under the name SETUP_CODE."
        }
        {...field("code")}
      />
      <TextInput label="Your name" name="name" autoComplete="name" {...field("name")} />
      <TextInput label="Your email" name="username" type="email" autoComplete="username" {...field("email")} />
      <PasswordInput label="Choose a password" name="password" isNew {...field("password")} />
      <Note>{problem}</Note>
      <Btn type="submit" tone="main" disabled={isBusy}>
        {isBusy ? "One moment …" : "Make the account"}
      </Btn>
    </LoginFrame>
  );
}
