"use client";

import { useState } from "react";
import { Btn, TextInput } from "@/components/admin/ui";
import { api } from "@/lib/admin/api";
import { Note, TextBtn } from "./fields";
import { LoginFrame } from "./LoginFrame";
import { useSend } from "./useSend";

/** The field for the six digits. Phones offer the code by themselves. */
export const CodeInput = ({ value, onChange, error, hint }: { value: string; onChange: (value: string) => void; error?: string; hint?: string }) => (
  <TextInput
    label="Code from your authenticator app"
    name="code"
    inputMode="numeric"
    autoComplete="one-time-code"
    maxLength={7}
    placeholder="6 digits"
    value={value}
    onChange={onChange}
    error={error}
    hint={hint}
  />
);

/** The second step of the login */
export function CodeStep({ onDone, onBack }: { onDone: () => Promise<void>; onBack: () => void }) {
  const [code, setCode] = useState("");
  const [isRecovery, setRecovery] = useState(false);
  const { isBusy, send, fields, problem, clear } = useSend();
  const submit = () =>
    send(async () => {
      await api("auth/mfa", { method: "POST", body: { code } });
      await onDone();
    });
  return (
    <LoginFrame title="One more step" text="Your password was right. The code shows that it is you." onSubmit={submit}>
      {isRecovery ? (
        <TextInput
          label="Recovery code"
          name="recovery-code"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={40}
          placeholder="xxxx-xxxx-xxxx-xxxx"
          hint="One of the ten codes that you saved during the setup. Each one works once."
          value={code}
          onChange={setCode}
          error={fields.code}
        />
      ) : (
        <CodeInput value={code} onChange={setCode} error={fields.code} />
      )}
      <Note>{problem}</Note>
      <Btn type="submit" tone="main" disabled={isBusy}>
        {isBusy ? "One moment …" : "Go on"}
      </Btn>
      <div className="flex flex-wrap justify-between gap-x-4">
        <TextBtn
          onClick={() => {
            setRecovery(!isRecovery);
            setCode("");
            clear();
          }}
        >
          {isRecovery ? "Use the app" : "I do not have my phone"}
        </TextBtn>
        <TextBtn onClick={onBack}>Another account</TextBtn>
      </div>
    </LoginFrame>
  );
}
