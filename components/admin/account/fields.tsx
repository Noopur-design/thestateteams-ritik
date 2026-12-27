"use client";

import clsx from "clsx";
import { Check, Copy } from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { Btn, TextInput } from "@/components/admin/ui";

/** An error or a message that belongs to the whole form. It is read out when it appears. */
export const Note = ({ tone = "bad", children }: { tone?: "bad" | "good"; children?: ReactNode }) => (
  <div role={tone === "bad" ? "alert" : "status"} className="empty:hidden">
    {children && (
      <p
        className={clsx(
          "rounded-[12px] px-4 py-3 text-[0.9375rem] leading-normal text-pretty",
          tone === "bad" ? "bg-[#fdecea] text-[#b42318]" : "bg-accent-soft text-ink-500",
        )}
      >
        {children}
      </p>
    )}
  </div>
);

/** A password with a button that shows it, which is safer against typing errors than writing it twice */
export function PasswordInput({ isNew, ...props }: { isNew?: boolean } & Omit<ComponentProps<typeof TextInput>, "type" | "autoComplete">) {
  const [isShown, setShown] = useState(false);
  return (
    <div className="relative">
      <TextInput
        {...props}
        type={isShown ? "text" : "password"}
        autoComplete={isNew ? "new-password" : "current-password"}
        hint={props.hint ?? (isNew ? "At least 12 characters. Four or five words that do not belong together work well." : undefined)}
        minLength={isNew ? 12 : undefined}
        maxLength={200}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      <button
        type="button"
        aria-pressed={isShown}
        onClick={() => setShown(!isShown)}
        className="absolute -top-2.5 right-0 min-h-9 cursor-pointer px-1 text-[0.8125rem] leading-none font-medium text-ink-300 underline"
      >
        {isShown ? "Hide" : "Show"}
      </button>
    </div>
  );
}

/** Tells the password manager which account a password belongs to. Nobody has to see it. */
export const Username = ({ email }: { email: string }) => (
  <input type="email" name="username" autoComplete="username" value={email} readOnly tabIndex={-1} aria-hidden="true" className="sr-only" />
);

export function CopyBtn({ text, label = "Copy", ...props }: { text: string; label?: string } & Pick<ComponentProps<typeof Btn>, "size" | "tone">) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => setState("done"),
      () => setState("failed"),
    );
  return (
    <Btn icon={state === "done" ? Check : Copy} tone="outline" {...props} onClick={() => void copy()}>
      {{ idle: label, done: "Copied", failed: "Please copy it by hand" }[state]}
    </Btn>
  );
}

/** A button that looks like a link */
export const TextBtn = ({ className, ...props }: ComponentProps<"button">) => (
  <button type="button" className={clsx("min-h-9 cursor-pointer justify-self-start text-[0.9375rem] text-ink-300 underline", className)} {...props} />
);
