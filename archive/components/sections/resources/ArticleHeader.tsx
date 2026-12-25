import clsx from "clsx";
import type { CSSProperties } from "react";
import { ArrowLeftIcon } from "@/components/icons/arrows";
import { AuthorTile } from "@/components/ui/AuthorTile";
import { Badge } from "@/components/ui/Badge";
import { BrandTile } from "@/components/ui/BrandTile";
import { IconButton } from "@/components/ui/IconButton";
import { Media } from "@/components/ui/Media";
import { SplitLines } from "@/components/ui/SplitLines";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { articleBrand, articleDate, articleImage, categories, getAuthor, type Article } from "@/lib/articles";
import { getImage } from "@/lib/images";

/** The card at the top of an article */
export function ArticleHeader({ article }: { article: Article }) {
  const { title, intro, category, publishedAt, accentColor, video } = article;
  const image = articleImage(article);
  const brand = articleBrand(article);
  const author = getAuthor(article);

  return (
    <div
      className={clsx(
        "surface enter-fade-up relative mb-fluid-xl py-fluid-xl max-md:pb-unit-md md:pt-fluid-3xl md:pb-container-sm",
        accentColor ? "dark bg-(--accent-color)" : !brand && "white",
      )}
      style={accentColor ? ({ "--accent-color": accentColor } as CSSProperties) : undefined}
      data-adjacent-sheet-target=""
    >
      <IconButton
        icon={ArrowLeftIcon}
        label="Back to resources"
        href="/resources"
        variant="white"
        className="enter-pop max-md:mb-fluid-md md:absolute! md:top-fluid-sm md:left-fluid-sm"
      />
      <header className="grid grid-cols-2 items-end gap-x-gutter">
        <SplitLines className="order-2 col-span-full md:order-1">
          <h1 className="heading-2xl max-w-[20ch] text-pretty text-forest-500 dark:text-white">{title}</h1>
        </SplitLines>
        <div className="enter-fade order-3 col-span-full mt-fluid-2xl flex flex-col items-start gap-fluid-sm md:col-span-1">
          <p className="text-lg max-w-[52ch] text-pretty text-forest-300 dark:text-white">{intro}</p>
          <div className="w-full">
            {brand && <BrandTile brand={brand} />}
            {author && (
              <AuthorTile
                name={author.name}
                role={author.role}
                photo={author.photo ? getImage(author.photo, { alt: author.role ? "" : author.name }) : undefined}
              />
            )}
          </div>
        </div>
        <div className="enter-fade order-1 col-span-full mb-fluid-sm md:order-2 md:col-span-1 md:mt-fluid-2xl md:mb-0">
          <div className="flex flex-wrap items-center gap-4 md:mt-fluid-lg">
            <Badge variant="outline" className="text-sm">
              {categories[category].title}
            </Badge>
            <time className="text-sm text-forest-300 dark:text-white" dateTime={publishedAt}>
              {articleDate(article)}
            </time>
          </div>
        </div>
        {(image || video) && (
          <div className="order-4 col-span-full mt-fluid-2xl">
            <div className="overflow-hidden rounded-lg bg-neutral-300">
              <div className="enter-fade">
                {video && <VideoPlayer video={video} autoplay={false} />}
                {image && <Media image={image} fit="natural" loading="eager" sizes="(min-width: 700px) 90vw, 100vw" />}
              </div>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
