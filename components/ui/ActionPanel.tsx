import type { ReactNode } from "react";
import { Button } from "./Button";

type Props = { children: ReactNode; href: string; label: string; className?: string };

/** A white bar with one line and a button, under a grid of cards */
export const ActionPanel = ({ children, href, label, className }: Props) => (
  <div
    className={`mt-gutter flex flex-wrap items-center justify-between gap-x-fluid-lg gap-y-4 rounded-lg bg-white px-[clamp(1.25rem,1.9vw,2.25rem)] py-fluid-sm max-sm:mt-3 ${className ?? ""}`}
  >
    <p className="heading-xs text-pretty text-ink-300">{children}</p>
    <Button href={href} variant="grey" className="max-sm:w-full">
      {label}
    </Button>
  </div>
);
