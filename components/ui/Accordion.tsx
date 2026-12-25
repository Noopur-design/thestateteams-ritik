"use client";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { useState, type MouseEvent, type ReactNode } from "react";
import { useAnimatedDetails } from "@/hooks/useAnimatedDetails";
import { IconButton } from "./IconButton";

export type AccordionItem = { question: string; answer: ReactNode };

/** A list of questions where one answer is open at a time */
export function Accordion({ items }: { items: AccordionItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ul className="flex list-none flex-col gap-2.5 p-0">
      {items.map((item, i) => (
        <li key={item.question}>
          <Item {...item} isOpen={open === i} onToggle={() => setOpen(open === i ? null : i)} />
        </li>
      ))}
    </ul>
  );
}

function Item({ question, answer, isOpen, onToggle }: AccordionItem & { isOpen: boolean; onToggle: () => void }) {
  const { details, content } = useAnimatedDetails(isOpen);

  const onClick = (event: MouseEvent) => {
    event.preventDefault();
    onToggle();
  };

  return (
    <details
      ref={details}
      className={clsx(
        "white group relative isolate rounded-md bg-white before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-md before:bg-white before:content-[''] before:origin-center before:transform-gpu before:transition-[transform,scale] before:duration-(--transition-duration-fast) before:ease-bounce motion-safe:md:[@media(hover:hover)]:hover:not-[.is-open]:before:scale-x-101 motion-safe:md:[@media(hover:hover)]:hover:not-[.is-open]:before:scale-y-106",
        isOpen && "is-open",
      )}
    >
      <summary
        onClick={onClick}
        className="flex cursor-pointer list-none items-center justify-between gap-fluid-sm pr-7.5 max-md:p-unit-md md:p-fluid-sm [&::-webkit-details-marker]:hidden"
      >
        <span className="heading-xs font-medium text-pretty text-forest-500">{question}</span>
        <span className="shrink-0" aria-hidden="true">
          <IconButton
            decorative
            icon={ChevronDown}
            variant="white"
            className="shrink-0 motion-safe:transition-[color,rotate] motion-safe:duration-(--transition-duration-fast) motion-safe:ease-[var(--ease)] in-[.is-open]:rotate-180 md:[@media(hover:hover)]:group-hover:text-white md:[@media(hover:hover)]:group-hover:after:bg-forest-500 md:[@media(hover:hover)]:group-hover:before:scale-110 md:[@media(hover:hover)]:group-hover:after:scale-110 md:[@media(hover:hover)]:group-hover:after:opacity-100"
          />
        </span>
      </summary>
      <div ref={content}>
        <div className="text-lg py-fluid-xs text-pretty text-forest-300 max-md:px-unit-md max-md:pb-unit-md md:px-fluid-sm md:pb-fluid-md">
          {answer}
        </div>
      </div>
    </details>
  );
}
