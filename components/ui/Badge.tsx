import clsx from "clsx";
import type { ReactNode } from "react";

const variants = {
  green: "border-accent bg-accent text-ink-500",
  outline: "border-ink-300 text-ink-300 dark:border-white dark:text-white",
  peach: "border-accent-soft bg-accent-soft",
};

/** A small label, e.g. "New" or the category of an article */
export function Badge({ variant = "green", className, children }: { variant?: keyof typeof variants; className?: string; children: ReactNode }) {
  return <span className={clsx("inline-block rounded-xs border px-1 py-[2px] leading-none!", variants[variant], className)}>{children}</span>;
}
