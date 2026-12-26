import clsx from "clsx";
import type { Icon } from "@/lib/page-content";

export type IconItem = { icon: Icon; title: string; text: string };

/** A title and one line each, next to an icon in a green circle. For a colored panel: the texts take its text color. */
export const IconList = ({ items, className, itemClassName }: { items: IconItem[]; className?: string; itemClassName?: string }) => (
  <ul className={clsx("grid list-none p-0", className)}>
    {items.map(({ icon: Icon, title, text }) => (
      <li key={title} className={clsx("flex gap-4", itemClassName)}>
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-ink-500">
          <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="heading-sm leading-tight font-semibold">{title}</h3>
          <p className="text-lg mt-1 leading-[1.35] font-normal text-pretty opacity-80">{text}</p>
        </div>
      </li>
    ))}
  </ul>
);
