"use client";

import { useState, type FormEvent } from "react";
import { LogoMark } from "@/components/icons/LogoMark";
import type { Role } from "@/lib/admin/types";
import { Btn, Select, TextInput } from "./ui";

/** The demo account is no secret: it only opens data in the browser of whoever uses it. */
export const DEMO = { email: "demo@example.com", password: "clipbomber-demo" };

const roles: { value: Role; label: string }[] = [
  { value: "owner", label: "Owner: everything" },
  { value: "editor", label: "Editor: videos and website" },
  { value: "accounts", label: "Accounts: enquiries, quotations, invoices" },
  { value: "viewer", label: "Viewer: looks, changes nothing" },
];

export function Login({ onLogin }: { onLogin: (role: Role) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("owner");
  const [error, setError] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (email.trim().toLowerCase() === DEMO.email && password === DEMO.password) onLogin(role);
    else setError("Only the demo account works for now. Your own accounts follow when a database is connected.");
  };
  return (
    <main className="grid min-h-dvh place-items-center bg-ink-500 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-3 text-white">
          <LogoMark className="h-8 w-auto text-accent" />
          <span className="text-[1.5rem] leading-none font-bold tracking-[-0.03em]">ClipBomber</span>
        </div>
        <form onSubmit={submit} className="grid gap-4 rounded-[24px] bg-white p-6 sm:p-8">
          <h1 className="text-[1.5rem] leading-tight font-bold tracking-[-0.03em]">Log in to the panel</h1>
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
        </form>
        <a href="/" className="mt-5 inline-block text-[0.9375rem] text-ink-200 underline">
          Back to the website
        </a>
      </div>
    </main>
  );
}
