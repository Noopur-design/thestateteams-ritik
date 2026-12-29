"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LoginSkeleton } from "@/components/admin/skeletons";
import { Btn, BtnLink, TextInput } from "@/components/admin/ui";
import { api, ApiFailure } from "@/lib/admin/api";
import { Note, PasswordInput } from "./fields";
import { LoginFrame } from "./LoginFrame";
import { useSend } from "./useSend";

type Guest = { name: string; email: string; purpose: "invite" | "reset" };

/** Opened with a link from an email or a chat: chooses the first or a new password */
export function Welcome({ isLive }: { isLive: boolean }) {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [guest, setGuest] = useState<Guest | null>(null);
  const [problem, setProblem] = useState("");
  const [password, setPassword] = useState("");
  const form = useSend();

  useEffect(() => {
    if (!isLive) return setProblem("This link needs the database, which is not connected here.");
    const read = async () => {
      // The part behind the # stays in the browser, so it is sent on purpose, in the body of a request
      const next = location.hash.slice(1);
      setToken(next);
      setGuest(null);
      setProblem("");
      if (!next) return setProblem("A part of the link is missing. Please open the whole link from your email or chat again.");
      try {
        setGuest((await api<Guest>("auth/link/check", { method: "POST", body: { token: next } })).data);
      } catch (error) {
        setProblem(error instanceof ApiFailure ? error.message : "Something went wrong. Please open the link again.");
      }
    };
    void read();
    // Another link in the same tab does not load the page again
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [isLive]);

  if (problem)
    return (
      <LoginFrame title="This link does not work">
        <p className="text-[0.9375rem] leading-normal text-pretty">{problem}</p>
        <BtnLink tone="main" href="/admin">
          Go to the login
        </BtnLink>
      </LoginFrame>
    );
  if (!guest) return <LoginSkeleton />;

  const isInvite = guest.purpose === "invite";
  const submit = () =>
    form.send(async () => {
      await api("auth/link", { method: "POST", body: { token, password } });
      router.replace("/admin");
    });
  return (
    <LoginFrame
      title={isInvite ? `Welcome, ${guest.name}` : "Choose a new password"}
      text={
        isInvite
          ? "Choose a password for your account. Next time you log in with it and your email address."
          : "It holds from now on, and all your other devices are logged out."
      }
      onSubmit={submit}
    >
      <TextInput label="Email" name="username" type="email" autoComplete="username" readOnly value={guest.email} onChange={() => undefined} />
      <PasswordInput label="New password" name="password" isNew value={password} onChange={setPassword} error={form.fields.password} />
      <Note>{form.problem}</Note>
      <Btn type="submit" tone="main" disabled={form.isBusy}>
        {form.isBusy ? "One moment …" : "Save and go on"}
      </Btn>
    </LoginFrame>
  );
}
