"use client";

import { Smartphone } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Skeleton, SkeletonLines } from "@/components/ui/Skeleton";
import { Btn, BtnLink } from "@/components/admin/ui";
import { api } from "@/lib/admin/api";
import { CodeInput } from "./CodeStep";
import { CopyBtn, Note, PasswordInput, Username } from "./fields";
import { RecoveryCodes } from "./RecoveryCodes";
import { useSend } from "./useSend";

type Secret = { secret: string; link: string; qr: { size: number; path: string }; ticket: string };
/** Cameras need some white around the pattern */
const MARGIN = 3;

/** Connects an authenticator app, and shows the recovery codes afterwards */
export function SecondStepSetup({ email, onDone }: { email: string; onDone: () => void }) {
  const [secret, setSecret] = useState<Secret | null>(null);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [codes, setCodes] = useState<string[] | null>(null);
  const start = useSend();
  const finish = useSend();
  const load = () => start.send(async () => setSecret((await api<Secret>("auth/mfa/setup", { method: "POST" })).data));
  // Once, when it opens
  useEffect(() => void load(), []); // eslint-disable-line react-hooks/exhaustive-deps

  if (codes) return <RecoveryCodes codes={codes} email={email} onDone={onDone} />;
  if (!secret)
    return start.problem ? (
      <>
        <Note>{start.problem}</Note>
        <Btn onClick={() => void load()}>Try again</Btn>
      </>
    ) : (
      <div className="grid gap-5">
        <SkeletonLines widths={["80%", "95%", "60%"]} className="text-[0.9375rem]" />
        <Skeleton className="size-52 justify-self-center rounded-[12px]" />
        <Skeleton className="h-11 rounded-[12px]" />
        <p className="sr-only" role="status">
          Loading
        </p>
      </div>
    );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void finish.send(async () => {
      const { data } = await api<{ codes: string[] }>("auth/mfa/enable", { method: "POST", body: { ticket: secret.ticket, code, password } });
      setCodes(data.codes);
    });
  };
  const side = secret.qr.size + 2 * MARGIN;
  const step = "text-[1rem] leading-snug font-semibold";
  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <h2 className={step}>1. Add ClipBomber to an authenticator app</h2>
      <p className="-mt-2 text-[0.9375rem] leading-normal text-pretty text-ink-300">
        For example Google Authenticator, Microsoft Authenticator or Passwords on an iPhone. Scan this picture with it.
      </p>
      <svg viewBox={`${-MARGIN} ${-MARGIN} ${side} ${side}`} role="img" aria-label="QR code for the authenticator app" className="w-52 justify-self-center">
        <path fill="#fff" d={`M${-MARGIN} ${-MARGIN}h${side}v${side}h${-side}z`} />
        <path shapeRendering="crispEdges" d={secret.qr.path} />
      </svg>
      <div className="grid gap-3 rounded-[16px] bg-neutral-300 p-4">
        <p className="text-[0.875rem] leading-normal text-pretty">Is the app on this device? Then open it from here, or copy this code into it:</p>
        <p className="font-mono text-[0.9375rem] leading-normal [overflow-wrap:anywhere]">{secret.secret.match(/.{1,4}/g)!.join(" ")}</p>
        <div className="flex flex-wrap gap-2">
          <CopyBtn size="sm" text={secret.secret} label="Copy the code" />
          <BtnLink size="sm" tone="outline" icon={Smartphone} href={secret.link}>
            Open the app
          </BtnLink>
        </div>
      </div>
      <h2 className={step}>2. Show that it works</h2>
      <CodeInput value={code} onChange={setCode} error={finish.fields.code} hint="The app shows a new one every 30 seconds." />
      <Username email={email} />
      <PasswordInput label="Your password" name="password" value={password} onChange={setPassword} error={finish.fields.password} />
      <Note>{finish.problem}</Note>
      <Btn type="submit" tone="main" disabled={finish.isBusy}>
        {finish.isBusy ? "One moment …" : "Switch it on"}
      </Btn>
    </form>
  );
}
