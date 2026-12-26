import clsx from "clsx";
import type { IconText } from "@/lib/cms/types";
import { NamedIcon } from "./NamedIcon";

/** A title and one line each, next to an icon in a green circle. For a colored panel: the texts take its text color. */
export const IconList = ({ items, className, itemClassName }: { items: IconText[]; className?: string; itemClassName?: string }) => (
  <ul className={clsx("grid list-none p-0", className)}>
    {items.map(({ icon, title, text }) => (
      <li key={title} className={clsx("flex gap-4", itemClassName)}>
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-ink-500">
          <NamedIcon name={icon} className="size-6" />
        </span>
        <div className="min-w-0">
          <h3 className="heading-sm leading-tight font-semibold">{title}</h3>
          <p className="text-lg mt-1 leading-[1.35] font-normal text-pretty opacity-80">{text}</p>
        </div>
      </li>
    ))}
  </ul>
);
