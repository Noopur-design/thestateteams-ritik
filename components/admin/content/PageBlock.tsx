"use client";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { BtnLink, MoveButtons, Tag, Toggle } from "@/components/admin/ui";
import type { Block } from "./page-blocks";
import { showInPreview } from "@/components/admin/SitePreview";
import { TextFieldEditor } from "./TextFieldEditor";

type Props = {
  block: Block;
  isOpen: boolean;
  onToggle: () => void;
  /** Only on the home page, where the parts can change places */
  move?: { index: number; count: number; onMove: (to: number) => void };
};

/** One part of a page. It folds open to show its texts and its list. */
export function PageBlock({ block: { id, name, fields, alsoOn, List, note }, isOpen, onToggle, move }: Props) {
  const { site, change } = useAdmin();
  const isShown = !id || !site.hidden.includes(id);
  const hint = note?.(site);
  const title = fields.find(({ kind }) => kind === "title");
  return (
    <section className="min-w-0 rounded-[20px] bg-white">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1 p-3 sm:px-4">
        <h2 className="min-w-0 grow basis-56">
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => {
              if (!isOpen && title) showInPreview(site.text[title.key]);
              onToggle();
            }}
            className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[10px] px-1 text-left"
          >
            <ChevronDown
              className={clsx("size-5 shrink-0 text-ink-300 transition-transform duration-150", !isOpen && "-rotate-90")}
              strokeWidth={2}
              aria-hidden="true"
            />
            <span className="text-[1.0625rem] leading-tight font-semibold tracking-[-0.01em]">{name}</span>
            {!isShown && <Tag tone="warn">Hidden</Tag>}
          </button>
        </h2>
        {id && (
          <div role="group" aria-label={name} className="ml-auto flex items-center gap-1.5">
            {move && <MoveButtons {...move} name={name} />}
            <div className="ml-2">
              <Toggle
                label="Show"
                checked={isShown}
                onChange={(next) =>
                  change(
                    "hidden",
                    (hidden) => (next ? hidden.filter((other) => other !== id) : [...hidden, id]),
                    `${next ? "Showed" : "Hid"} the section ${name}`,
                  )
                }
              />
            </div>
          </div>
        )}
      </header>
      {isOpen && (
        <div className="grid gap-5 px-4 pt-1 pb-5 sm:px-6">
          {alsoOn && <p className="text-[0.875rem] leading-normal text-ink-300">The same texts are on the page {alsoOn}. A change here changes both.</p>}
          {fields.map((field) => (
            <TextFieldEditor key={field.key} field={field} />
          ))}
          {List && <List />}
          {hint && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-neutral-300 p-3 pl-4">
              <p className="min-w-0 grow basis-52 text-[0.875rem] leading-normal text-pretty">{hint.text}</p>
              {hint.href && (
                <BtnLink href={hint.href} size="sm" tone="outline" className="min-h-10">
                  {hint.label}
                </BtnLink>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
