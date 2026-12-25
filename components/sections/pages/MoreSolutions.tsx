import { LinkTiles } from "@/components/sections/LinkTiles";
import { solutions } from "@/content/solutions";
import type { Solution } from "@/lib/page-content";

/** Links to the other use cases, or to the other industries */
export const MoreSolutions = ({ current }: { current: Solution }) => (
  <LinkTiles
    title={current.kind === "industry" ? "More industries" : "More use cases"}
    links={solutions
      .filter(({ kind, slug }) => kind === current.kind && slug !== current.slug)
      .map(({ slug, title, thumbnail }) => ({ href: `/solutions/${slug}`, title, image: thumbnail }))}
  />
);
