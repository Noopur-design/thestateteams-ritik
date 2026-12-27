"use client";

import { Download } from "lucide-react";
import { Btn } from "@/components/admin/ui";
import { CopyBtn } from "./fields";

/** Shown once, right after the setup. The server only keeps their hashes. */
export function RecoveryCodes({ codes, email, onDone }: { codes: string[]; email: string; onDone: () => void }) {
  const text = [
    "Recovery codes for the ClipBomber panel",
    `Account: ${email}`,
    "Each code works once, when you do not have your phone.",
    "",
    ...codes,
    "",
  ].join("\n");
  const download = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    link.download = "clipbomber-recovery-codes.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  };
  return (
    <div className="grid gap-4">
      <h2 className="text-[1rem] leading-snug font-semibold">Save your recovery codes</h2>
      <p className="-mt-2 text-[0.9375rem] leading-normal text-pretty">
        If you lose your phone, one of these codes lets you in. Keep them in your password manager or print them. You see them only now.
      </p>
      <ul className="grid list-none grid-cols-1 gap-x-4 gap-y-2 rounded-[16px] bg-neutral-300 p-4 font-mono text-[0.9375rem] leading-normal xs:grid-cols-2">
        {codes.map((code) => (
          <li key={code} className="whitespace-nowrap">
            {code}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <CopyBtn text={text} />
        <Btn tone="outline" icon={Download} onClick={download}>
          Download
        </Btn>
      </div>
      <Btn tone="main" onClick={onDone}>
        I have saved them
      </Btn>
    </div>
  );
}
