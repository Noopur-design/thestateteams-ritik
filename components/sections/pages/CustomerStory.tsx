import { ArrowRightIcon } from "@/components/icons/arrows";
import { Badge } from "@/components/ui/Badge";
import { BrandTile } from "@/components/ui/BrandTile";
import { IconButton } from "@/components/ui/IconButton";
import { Link } from "@/components/ui/Link";
import { Media } from "@/components/ui/Media";
import { articleBrand, articleImage, categories, getArticle } from "@/lib/articles";
import { growWithTitle } from "@/lib/hover";

/** A card about one customer story, from content/articles */
export function CustomerStory({ slug }: { slug: string }) {
  const article = getArticle(slug);
  if (!article) throw new Error(`"${slug}" is not in content/articles`);
  const { title, intro, category } = article;
  const href = `/resources/${slug}`;
  const image = articleImage(article);
  const brand = articleBrand(article);

  return (
    <section className="container-sm my-fluid-xl">
      <div className="grid grid-cols-1 items-center gap-x-gutter gap-y-fluid-2xl overflow-hidden rounded-lg bg-neutral-500 p-container-sm md:grid-cols-2">
        <div className="group/copy flex flex-col items-start gap-fluid-md py-fluid-md">
          <Badge variant="outline" className="text-md-medium">
            {categories[category].title}
          </Badge>
          <h2 className="heading-lg max-w-[16ch] text-pretty text-forest-500">
            <Link href={href} tabIndex={-1}>
              {title}
            </Link>
          </h2>
          <p className="text-md max-w-[30ch] text-pretty text-forest-300">{intro}</p>
          <IconButton icon={ArrowRightIcon} label={title} href={href} size="md" className={growWithTitle} />
        </div>
        <div className="relative overflow-hidden rounded-md bg-neutral-300">
          <Link className="block" href={href} tabIndex={-1} aria-label={title}>
            {image && <Media image={image} fit="natural" sizes="(min-width: 1000px) 45vw, 90vw" className="w-full" />}
          </Link>
          {brand && (
            <div className="pointer-events-none absolute inset-x-fluid-sm bottom-fluid-sm z-1">
              <BrandTile brand={brand} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
