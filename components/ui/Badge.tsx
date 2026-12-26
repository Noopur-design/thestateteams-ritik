import clsx from "clsx";
import type { ReactNode } from "react";

const variants = {
  green: "border-coral bg-coral text-ink-500",
  outline: "border-ink-300 text-ink-300 dark:border-white dark:text-white",
  peach: "border-coral-soft bg-coral-soft",
};

/** A small label, e.g. "New" or the category of an article */
export function Badge({ variant = "green", className, children }: { variant?: keyof typeof variants; className?: string; children: ReactNode }) {
  return <span className={clsx("inline-block rounded-xs border px-1 py-[2px] leading-none!", variants[variant], className)}>{children}</span>;
}
