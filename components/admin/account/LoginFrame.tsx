import type { FormEvent, ReactNode } from "react";
import { LogoMark } from "@/components/icons/LogoMark";

type Props = {
  title: string;
  text?: string;
  /** Makes the box a form */
  onSubmit?: () => void;
  /** Leaves the first check to the browser. Without it, the form shows its own messages, which are clearer. */
  isCheckedByBrowser?: boolean;
  children: ReactNode;
};

/** The dark page in front of the panel, with one white box */
export function LoginFrame({ title, text, onSubmit, isCheckedByBrowser, children }: Props) {
  const box = "grid gap-4 rounded-[24px] bg-white p-6 sm:p-8";
  const content = (
    <>
      <h1 className="text-[1.5rem] leading-tight font-bold tracking-[-0.03em]">{title}</h1>
      {text && <p className="-mt-1 text-[0.9375rem] leading-normal text-pretty text-ink-300">{text}</p>}
      {children}
    </>
  );
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.();
  };
  return (
    <main className="grid min-h-dvh place-items-center bg-ink-500 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-3 text-white">
          <LogoMark className="h-8 w-auto text-accent" />
          <span className="text-[1.5rem] leading-none font-bold tracking-[-0.03em]">ClipBomber</span>
        </div>
        {onSubmit ? (
          <form onSubmit={submit} noValidate={!isCheckedByBrowser} className={box}>
            {content}
          </form>
        ) : (
          <div className={box}>{content}</div>
        )}
        {/* Loads the page: the website and the panel share nothing */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="mt-5 inline-block text-[0.9375rem] text-ink-200 underline">
          Back to the website
        </a>
      </div>
    </main>
  );
}
