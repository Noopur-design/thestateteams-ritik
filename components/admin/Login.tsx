"use client";

import { useState } from "react";
import type { Role } from "@/lib/admin/types";
import { LoginFrame } from "./account/LoginFrame";
import { Btn, Select, TextInput } from "./ui";

/** The demo account is no secret: it only opens data in the browser of whoever uses it. */
export const DEMO = { email: "demo@example.com", password: "clipbomber-demo" };

const roles: { value: Role; label: string }[] = [
  { value: "owner", label: "Owner: everything" },
  { value: "editor", label: "Editor: videos and website" },
  { value: "accounts", label: "Accounts: enquiries, quotations, invoices" },
  { value: "viewer", label: "Viewer: looks, changes nothing" },
];

/** The login of the demo. With a database there are accounts instead, see account/LiveLogin.tsx. */
export function Login({ onLogin }: { onLogin: (role: Role) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("owner");
  const [error, setError] = useState("");
  const submit = () => {
    if (email.trim().toLowerCase() === DEMO.email && password === DEMO.password) onLogin(role);
    else setError("Only the demo account works for now. Your own accounts follow when a database is connected.");
  };
  return (
    <LoginFrame title="Log in to the panel" onSubmit={submit} isCheckedByBrowser>
      <TextInput label="Email" type="email" autoComplete="username" value={email} onChange={setEmail} />
      <TextInput label="Password" type="password" autoComplete="current-password" value={password} onChange={setPassword} error={error} />
      <Btn type="submit" tone="main">
        Log in
      </Btn>
      <div className="mt-2 grid gap-3 rounded-[16px] bg-accent-soft p-4">
        <p className="text-[0.9375rem] leading-normal text-pretty">
          <strong className="font-semibold">Try the demo.</strong> Everything works, and what you change stays in this browser. Nobody else sees it.
        </p>
        <Select label="Open it as" value={role} onChange={setRole} options={roles} />
        <Btn tone="accent" onClick={() => onLogin(role)}>
          Open the demo account
        </Btn>
      </div>
    </LoginFrame>
  );
}
