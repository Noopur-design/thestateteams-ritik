import type { ReactNode } from "react";
import { Rail } from "@/components/ui/Rail";

export type RailItem = {
  name: string;
  /** Small line under the name */
  text?: string;
  /** A logo or an icon, shown in a box of 64 × 64 */
  picture: ReactNode;
};

/** Logos or icons with a name, moving past in a row */
export const LogoRail = ({ items }: { items: RailItem[] }) => (
  <Rail>
    {items.map(({ name, text, picture }) => (
      <article key={name} className="relative shrink-0 max-md:w-[16.75rem] md:w-[19.75rem]">
        <div
          className="pointer-events-none absolute inset-0 origin-center rounded-lg bg-white motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-bounce [.c-rail.is-dragging_&]:motion-safe:scale-95"
          aria-hidden="true"
        />
        <div className="relative flex items-center max-md:gap-2.5 max-md:p-3.5 md:gap-5.5 md:p-7.5">
          <div className="size-16 shrink-0 overflow-hidden rounded-md">{picture}</div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-md-medium truncate text-forest-500">{name}</p>
            {text && <p className="text-sm truncate text-forest-300">{text}</p>}
          </div>
        </div>
      </article>
    ))}
  </Rail>
);
