import clsx from "clsx";
import type { Brand } from "@/lib/types";
import { Media } from "./Media";

/** A customer's logo, name and industry */
export function BrandTile({ brand, size = "md" }: { brand: Brand; size?: "sm" | "md" }) {
  const isSmall = size === "sm";
  return (
    <div
      className={clsx("inline-flex w-full items-center rounded-md bg-white", isSmall ? "gap-2.5 p-2.5" : "max-w-96 gap-4 p-4 max-md:gap-2.5 max-md:p-fluid-sm")}
    >
      <div className={clsx("shrink-0 overflow-hidden rounded-sm bg-neutral-300 max-md:size-10", isSmall ? "md:size-15" : "md:size-17")}>
        <Media image={brand.logo} sizes="68px" className="size-full" imageClassName="object-contain!" />
      </div>
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-md-medium truncate text-forest-500">{brand.name}</p>
        {brand.industry && <p className="text-sm truncate font-normal text-forest-300">{brand.industry}</p>}
      </div>
    </div>
  );
}
