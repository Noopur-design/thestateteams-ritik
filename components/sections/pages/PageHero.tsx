import clsx from "clsx";
import { Badge } from "@/components/ui/Badge";
import { SplitLines } from "@/components/ui/SplitLines";
import { getImage } from "@/lib/images";
import { paragraphs, type PageContent } from "@/lib/page-content";
import { HeroButtons } from "./HeroButtons";
import { Picture } from "./Picture";

type Props = {
  /** Small line above the title */
  name: string;
  badge?: string;
  hero: PageContent["hero"];
  /** Shape of the picture. By default its own. */
  ratio?: string;
};

/** Top of a product or use case page */
export function PageHero({ name, badge, hero, ratio }: Props) {
  const { title, intro, mobileImage, ...media } = hero;
  return (
    <section className="container-sm enter-fade-up pt-safe-header">
      <div className="surface white flex flex-col gap-fluid-2xl py-fluid-2xl" data-adjacent-sheet-target="">
        <div className="flex flex-col items-start gap-fluid-md">
          <div className="flex w-full items-center justify-between gap-gutter">
            <p className="text-lg text-forest-300">
              <span className="enter-pop inline-block">{name}</span>
            </p>
            {badge && (
              <span className="enter-pop inline-flex shrink-0">
                <Badge className="text-md-medium">{badge}</Badge>
              </span>
            )}
          </div>
          <SplitLines>
            <h1 className="heading-2xl max-w-[20ch] text-pretty text-forest-500">{title}</h1>
          </SplitLines>
          <HeroButtons />
        </div>
        {mobileImage && <Frame image={mobileImage} className="md:hidden" />}
        <Frame {...media} ratio={ratio} className={mobileImage && "max-md:hidden"} />
        <div className="enter-fade heading-md text-pretty text-forest-500">
          {paragraphs(intro).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

function Frame({ ratio, className, ...media }: Omit<PageContent["hero"], "title" | "intro"> & { ratio?: string; className?: string }) {
  const image = media.image && getImage(media.image);
  return (
    <div
      className={clsx("overflow-hidden rounded-lg bg-neutral-300", className)}
      style={{ aspectRatio: ratio ?? (image ? `${image.width} / ${image.height}` : undefined) }}
    >
      <div className="enter-fade size-full">
        <Picture {...media} sizes="90vw" />
      </div>
    </div>
  );
}
