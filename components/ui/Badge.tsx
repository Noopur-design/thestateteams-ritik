import clsx from "clsx";
import type { ReactNode } from "react";

const variants = {
  green: "border-[#00B72B] bg-[#00B72B] text-white",
  outline: "border-forest-300 text-forest-300 dark:border-white dark:text-white",
  peach: "border-[#FFE6D6] bg-[#FFE6D6]",
};

/** A small label, e.g. "New" or the category of an article */
export function Badge({ variant = "green", className, children }: { variant?: keyof typeof variants; className?: string; children: ReactNode }) {
  return <span className={clsx("inline-block rounded-xs border px-1 py-[2px] leading-none!", variants[variant], className)}>{children}</span>;
}
