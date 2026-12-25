import { ArrowRightIcon } from "@/components/icons/arrows";
import { Badge } from "@/components/ui/Badge";
import { IconButton } from "@/components/ui/IconButton";
import { Link } from "@/components/ui/Link";
import { Media } from "@/components/ui/Media";
import { SplitLines } from "@/components/ui/SplitLines";
import { articleImage, categories, type Article } from "@/lib/articles";
import { growWithTitle } from "@/lib/hover";

/** The large article above the list on /resources */
export function FeaturedArticle({ article }: { article: Article }) {
  const href = `/resources/${article.slug}`;
  const image = articleImage(article);
  return (
    <section className="container-sm enter-fade-up my-fluid-xl">
      <div className="grid grid-cols-1 items-center gap-x-gutter gap-y-fluid-2xl overflow-hidden rounded-lg bg-neutral-500 p-container-sm md:grid-cols-2">
        <div className="group/copy flex flex-col items-start gap-fluid-md py-fluid-md">
          <span className="enter-pop inline-block">
            <Badge variant="outline" className="text-md-medium">
              {categories[article.category].title}
            </Badge>
          </span>
          <SplitLines>
            <h2 className="heading-lg enter-fade-up max-w-[16ch] text-pretty text-forest-500">
              <Link href={href} tabIndex={-1}>
                {article.title}
              </Link>
            </h2>
          </SplitLines>
          <p className="text-md enter-fade max-w-[30ch] text-pretty text-forest-300">{article.intro}</p>
          <span className="enter-pop inline-block">
            <IconButton icon={ArrowRightIcon} label={article.title} href={href} size="md" className={growWithTitle} />
          </span>
        </div>
        <div className="relative origin-center overflow-hidden rounded-md bg-neutral-300 motion-safe:transform-gpu motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-bounce motion-safe:not-anim-ready:scale-90 motion-safe:anim-ready:scale-100">
          <Link className="block" href={href} tabIndex={-1} aria-label={article.title}>
            {image && <Media image={image} fit="natural" sizes="(min-width: 1000px) 45vw, 90vw" className="w-full" />}
          </Link>
        </div>
      </div>
    </section>
  );
}
