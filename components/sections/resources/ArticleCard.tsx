import clsx from "clsx";
import { Badge } from "@/components/ui/Badge";
import { BrandTile } from "@/components/ui/BrandTile";
import { Link } from "@/components/ui/Link";
import { Media } from "@/components/ui/Media";
import type { ArticleCardData } from "@/lib/types";

/** `isAnimated` lets the card grow into place when its page or list appears */
export function ArticleCard({ article, isAnimated }: { article: ArticleCardData; isAnimated?: boolean }) {
  const href = `/resources/${article.slug}`;
  return (
    <article
      className={clsx(
        "group/card relative isolate flex h-full flex-col gap-5 rounded-lg p-7.5 pb-10 before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:origin-center before:transform-gpu before:rounded-lg before:transition-[transform,scale] before:duration-(--transition-duration-fast) before:ease-bounce before:content-[''] md:[@media(hover:hover)]:hover:before:scale-101",
        article.isCustomerStory ? "before:bg-neutral-500" : "before:bg-white",
        isAnimated && "c-article-card motion-safe:not-anim-ready:before:scale-95 motion-safe:anim-ready:before:scale-100",
      )}
    >
      <Link className="absolute inset-0 z-1 rounded-lg" href={href} aria-label={article.title} />
      {article.image && (
        <div
          className={clsx(
            "relative aspect-3/2 origin-center overflow-hidden rounded-md bg-neutral-300",
            isAnimated &&
              "c-article-card_media motion-safe:transform-gpu motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-bounce motion-safe:not-anim-ready:scale-90 motion-safe:anim-ready:scale-100",
          )}
        >
          <Media image={article.image} sizes="(min-width: 1200px) 30vw, (min-width: 700px) 45vw, 90vw" className="size-full" />
          {article.brand && (
            <div className="absolute inset-x-0 bottom-0 p-unit-md">
              <BrandTile brand={article.brand} size="sm" />
            </div>
          )}
        </div>
      )}
      <div className="relative flex flex-1 flex-col gap-5">
        <div className="flex flex-wrap items-center gap-[13px]">
          <Badge variant="outline">{article.category}</Badge>
          <p className="text-sm text-forest-300">{article.date}</p>
        </div>
        <h3 className="heading-sm text-forest-500">
          <Link href={href} tabIndex={-1}>
            {article.title}
          </Link>
        </h3>
      </div>
    </article>
  );
}
