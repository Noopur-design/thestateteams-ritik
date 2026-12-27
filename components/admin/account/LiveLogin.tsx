"use client";

import { useState } from "react";
import { Btn, TextInput } from "@/components/admin/ui";
import { api } from "@/lib/admin/api";
import { Note, PasswordInput, TextBtn } from "./fields";
import { LoginFrame } from "./LoginFrame";
import { useSend } from "./useSend";

type Props = { /** e.g. why the login is back */ notice?: string; hasEmail: boolean; onDone: () => Promise<void> };

export function LiveLogin({ notice, hasEmail, onDone }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isForgotten, setForgotten] = useState(false);
  const { isBusy, send, fields, problem } = useSend();
  if (isForgotten) return <Forgotten email={email} onEmail={setEmail} hasEmail={hasEmail} onBack={() => setForgotten(false)} />;
  const submit = () =>
    send(async () => {
      await api("auth/login", { method: "POST", body: { email, password } });
      await onDone();
    });
  return (
    <LoginFrame title="Log in to the panel" onSubmit={submit}>
      <Note tone="good">{!problem && notice}</Note>
      <TextInput label="Email" name="username" type="email" autoComplete="username" value={email} onChange={setEmail} error={fields.email} />
      <PasswordInput label="Password" name="password" value={password} onChange={setPassword} error={fields.password} />
      <Note>{problem}</Note>
      <Btn type="submit" tone="main" disabled={isBusy}>
        {isBusy ? "One moment …" : "Log in"}
      </Btn>
      <TextBtn onClick={() => setForgotten(true)}>Forgot your password?</TextBtn>
    </LoginFrame>
  );
}

function Forgotten({ email, onEmail, hasEmail, onBack }: { email: string; onEmail: (email: string) => void; hasEmail: boolean; onBack: () => void }) {
  const [isSent, setSent] = useState(false);
  const { isBusy, send, fields, problem } = useSend();
  const back = <TextBtn onClick={onBack}>Back to the login</TextBtn>;
  if (!hasEmail)
    return (
      <LoginFrame title="Forgot your password?">
        <p className="text-[0.9375rem] leading-normal text-pretty">
          Ask an owner of the panel for a link. They open Team, choose your name and make a link for a new password.
        </p>
        <p className="text-[0.9375rem] leading-normal text-pretty text-ink-300">Are you the only owner? Then ask the person who set up the website for you.</p>
        {back}
      </LoginFrame>
    );
  if (isSent)
    return (
      <LoginFrame title="Look into your emails">
        <p className="text-[0.9375rem] leading-normal text-pretty">
          If there is an account for <strong className="font-semibold [overflow-wrap:anywhere]">{email.trim()}</strong>, a link is on its way. It works for 60
          minutes. Please look into the spam folder as well.
        </p>
        {back}
      </LoginFrame>
    );
  const submit = async () => {
    if (await send(() => api("auth/forgot", { method: "POST", body: { email } }))) setSent(true);
  };
  return (
    <LoginFrame title="Forgot your password?" text="We send you a link to choose a new one." onSubmit={submit}>
      <TextInput label="Email" name="username" type="email" autoComplete="username" value={email} onChange={onEmail} error={fields.email} />
      <Note>{problem}</Note>
      <Btn type="submit" tone="main" disabled={isBusy}>
        {isBusy ? "One moment …" : "Send the link"}
      </Btn>
      {back}
    </LoginFrame>
  );
}
