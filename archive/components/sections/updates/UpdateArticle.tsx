import { Button } from "@/components/ui/Button";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Link } from "@/components/ui/Link";
import { Media } from "@/components/ui/Media";
import { RichText } from "@/components/ui/RichText";
import { getImage } from "@/lib/images";
import type { Update } from "@/lib/updates";
import { UpdateTags } from "./UpdateTags";

type Props = {
  update: Update;
  /** One of many on a page: the title and the picture link to the update's own page */
  isInList?: boolean;
};

/** A complete product update in a white block */
export function UpdateArticle({ update, isInList }: Props) {
  const { slug, title, image, video, body, button } = update;
  const href = `/whats-new/${slug}`;
  return (
    <article className="flex w-full flex-col gap-fluid-lg overflow-clip rounded-lg bg-white px-unit-md py-fluid-2xl md:px-container-sm">
      <header className="flex flex-col gap-fluid-sm">
        <div className="flex flex-wrap items-center gap-fluid-xs">
          <UpdateTags update={update} />
        </div>
        {isInList ? (
          <h2 className="heading-md text-balance text-forest-500">
            <Link href={href}>{title}</Link>
          </h2>
        ) : (
          <h1 className="heading-xl text-balance text-forest-500">{title}</h1>
        )}
      </header>
      {(image || video) && (
        <div className="relative w-full">
          {image && (
            <Media
              image={getImage(image.file, image)}
              fit="natural"
              sizes="(min-width: 1000px) 62vw, 100vw"
              className="block w-full overflow-hidden rounded-md bg-neutral-500"
            />
          )}
          {video && (
            <div className="relative w-full overflow-hidden rounded-md bg-neutral-500" style={{ aspectRatio: `${video.width} / ${video.height}` }}>
              <InlineVideo video={video} />
            </div>
          )}
          {isInList && <Link href={href} className="absolute inset-0 z-1 rounded-md" tabIndex={-1} aria-label={title} />}
        </div>
      )}
      <RichText blocks={body} />
      {button && (
        <div>
          <Button href={button.href}>
            <span>{button.label}</span>
          </Button>
        </div>
      )}
    </article>
  );
}
