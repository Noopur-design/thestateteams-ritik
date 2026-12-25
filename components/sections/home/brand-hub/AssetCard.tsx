import { Children, type ReactNode } from "react";
import { Track } from "./Track";

type AssetCardProps = {
  title: string;
  /** The side of the screen it flies in from */
  from: "left" | "right";
  /** One <Tile> for each asset */
  children: ReactNode;
};

/** A white card with a row of assets of one kind. BrandHub.behaviour.ts makes it fly in. */
export function AssetCard({ title, from, children }: AssetCardProps) {
  return (
    <article
      className="c-brand-hub_asset flex flex-col gap-2.5 overflow-hidden bg-white py-2.5 max-md:rounded-md md:gap-4 md:rounded-[20px] md:py-4"
      data-fly-from={from}
    >
      <Track className="c-brand-hub_track">{children}</Track>
      <div className="flex items-baseline justify-between gap-fluid-xs px-2.5 max-md:pb-1 md:px-4">
        <h4 className="text-md-medium text-forest-500">{title}</h4>
        <p className="text-sm text-forest-300 max-md:hidden">{`${Children.count(children)} assets`}</p>
      </div>
    </article>
  );
}
