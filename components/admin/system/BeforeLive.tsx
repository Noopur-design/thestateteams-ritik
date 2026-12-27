"use client";

import { Check, Circle } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { canOpen } from "@/components/admin/navigation";
import { BtnLink, Panel } from "@/components/admin/ui";
import { checklistOf } from "./checklist";

/** What is still missing, each point with a way to the place where it is done */
export function BeforeLive() {
  const { isLive, site, workspace, me } = useAdmin();
  const points = checklistOf(site, workspace, isLive).filter(({ area }) => canOpen(me.role, area));
  const open = points.filter(({ isDone }) => !isDone);
  const done = points.filter(({ isDone }) => isDone);
  return (
    <Panel title="Before the site goes live" text={open.length ? `${done.length} of ${points.length} points are done.` : "All points are done."}>
      <ul className="grid list-none divide-y divide-ink-500/10 p-0">
        {open.map(({ title, text, action, href }) => (
          <li key={title} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3.5 first:pt-0 last:pb-0">
            <Circle className="size-5 shrink-0 self-start text-ink-300 sm:self-center" strokeWidth={2} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h3 className="text-[0.9375rem] leading-snug font-medium">{title}</h3>
              <p className="mt-0.5 text-[0.875rem] leading-snug text-pretty text-ink-300">{text}</p>
            </div>
            <BtnLink href={href} size="sm" aria-label={`${action}: ${title}`} className="min-h-10 max-sm:ml-9 max-sm:w-[calc(100%-2.25rem)]">
              {action}
            </BtnLink>
          </li>
        ))}
        {done.map(({ title }) => (
          <li key={title} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
            <Check className="size-5 shrink-0 text-accent-deep" strokeWidth={2.5} aria-hidden="true" />
            <span className="text-[0.9375rem] leading-snug text-ink-300">
              {title}
              <span className="sr-only"> (done)</span>
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
