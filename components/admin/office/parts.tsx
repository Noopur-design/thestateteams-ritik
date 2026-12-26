"use client";

import { TriangleAlert } from "lucide-react";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { canOpen } from "@/components/admin/navigation";
import { Stat, Tag } from "@/components/admin/ui";
import type { Paper } from "@/lib/admin/types";
import { kinds, missingIn, stateNames, stateTones, type Kind, type PaperState } from "./papers";

export const StateTag = ({ state }: { state: PaperState }) => <Tag tone={stateTones[state]}>{stateNames[state]}</Tag>;

export const Notice = ({ children }: { children: ReactNode }) => (
  <div className="flex items-start gap-3 rounded-[16px] bg-[#fff1d6] px-4 py-3.5 text-[0.9375rem] leading-normal text-[#7a4b00]">
    <TriangleAlert className="mt-0.5 size-5 shrink-0" strokeWidth={2} aria-hidden="true" />
    <div className="min-w-0 text-pretty">{children}</div>
  </div>
);

/** Says which of the business details are still missing on a paper, and where to fill them in */
export function MissingDetails({ paper }: { paper: Paper }) {
  const { office, me } = useAdmin();
  const missing = missingIn(office.business, paper);
  if (!missing.length) return null;
  return (
    <Notice>
      Missing on this {kinds[paper.kind].one}: {missing.join(", and ")}.{" "}
      {canOpen(me.role, "system") ? (
        <NextLink href="/admin/settings" className="font-semibold underline">
          Fill it in on the Settings screen
        </NextLink>
      ) : (
        "The owner can fill it in on the Settings screen."
      )}
    </Notice>
  );
}

/** The sums above a list. On a phone they share one box, so that the list starts on the first screen. */
export const Stats = ({ items }: { items: { label: string; value: string; hint: string }[] }) => (
  <>
    <div className="grid grid-cols-3 gap-5 max-sm:hidden">
      {items.map((item) => (
        <Stat key={item.label} {...item} />
      ))}
    </div>
    <dl className="grid gap-3 rounded-[20px] bg-white p-4 sm:hidden">
      {items.map(({ label, value, hint }) => (
        <div key={label} className="flex items-center justify-between gap-4">
          <dt className="text-[0.9375rem] leading-tight">
            {label}
            <span className="block text-[0.8125rem] text-ink-300">{hint}</span>
          </dt>
          <dd className="text-[1.25rem] leading-none font-bold tracking-[-0.02em] tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  </>
);

/** One line of a sum */
export const SumLine = ({ label, children, isStrong }: { label: ReactNode; children: ReactNode; isStrong?: boolean }) => (
  <div
    className={`flex items-baseline justify-between gap-4 ${isStrong ? "border-t border-ink-500/12 pt-3 text-[1.25rem] font-bold tracking-[-0.02em]" : "text-[0.9375rem]"}`}
  >
    <dt className={isStrong ? undefined : "text-ink-300"}>{label}</dt>
    <dd className="text-right tabular-nums">{children}</dd>
  </div>
);
