import clsx from "clsx";
import type { ComponentProps } from "react";

/** A square in the row of an asset card, which pops up when it comes into view */
export function Tile({ className, ...props }: ComponentProps<"div">) {
  return <div className={clsx("aspect-square overflow-hidden max-md:rounded-[9px] md:rounded-md", className)} data-blossom-slide="" {...props} />;
}
