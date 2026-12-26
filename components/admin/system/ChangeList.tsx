"use client";

import NextLink from "next/link";
import { useAdmin } from "@/components/admin/AdminProvider";
import { canOpen, linkFor } from "@/components/admin/navigation";
import type { PartChange } from "./parts";

/** The parts that are different, each with what changed in it. With `hasLinks` they lead to the screen where they are changed. */
export function ChangeList({ changes, hasLinks }: { changes: PartChange[]; hasLinks?: boolean }) {
  const { me } = useAdmin();
  return (
    <ul className="grid list-none gap-1 p-0">
      {changes.map(({ key, name, href, details }) => {
        const area = linkFor(href.split("?")[0])?.area;
        return (
          <li key={key} className="text-[0.9375rem] leading-snug text-pretty">
            {hasLinks && area && canOpen(me.role, area) ? (
              <NextLink href={href} className="group flex min-h-10 flex-wrap items-center gap-x-2">
                <span className="font-medium underline decoration-ink-500/30 underline-offset-4 group-hover:decoration-ink-500">{name}</span>
                {details && <span className="text-[0.875rem] text-ink-300">{details}</span>}
              </NextLink>
            ) : (
              <>
                <span className="font-medium">{name}</span>
                {details && <span className="text-ink-300">: {details}</span>}
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
