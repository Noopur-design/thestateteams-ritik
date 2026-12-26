import type { IconName } from "@/lib/icons";
import { NamedIcon } from "./NamedIcon";

/** Short words with an icon, in white pills next to each other */
export const IconPills = ({ items }: { items: [IconName, string][] }) => (
  <ul className="flex list-none flex-wrap gap-2 p-0 md:gap-3.5">
    {items.map(([icon, text], i) => (
      <li
        key={i}
        className="flex items-center gap-2 rounded-full bg-white px-4 py-3 text-[length:var(--text-fluid-heading-sm)] leading-none font-medium tracking-[-0.02em] max-sm:text-[0.9375rem] md:gap-3 md:px-[1.1em] md:py-[0.7em]"
      >
        <NamedIcon name={icon} className="size-[1.2em] text-accent-deep" />
        {text}
      </li>
    ))}
  </ul>
);
