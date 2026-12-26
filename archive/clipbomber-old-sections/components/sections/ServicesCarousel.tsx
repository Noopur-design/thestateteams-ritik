import type { ReactNode } from "react";
import { Carousel } from "@/components/ui/Carousel";
import { Link } from "@/components/ui/Link";
import { Media } from "@/components/ui/Media";
import { services } from "@/content/services";
import type { Service } from "@/lib/page-content";
import { CarouselHeader } from "./CarouselHeader";

type Props = {
  title: string;
  /** A button next to the title */
  action?: ReactNode;
};

/** All services in a row of cards */
export function ServicesCarousel({ title, action }: Props) {
  return (
    <Carousel
      trackClassName="py-3"
      header={
        <CarouselHeader action={action}>
          <h2 className="max-w-[17ch] text-pretty">{title}</h2>
        </CarouselHeader>
      }
    >
      {services.map((service) => (
        <ServiceCard key={service.slug} {...service} />
      ))}
    </Carousel>
  );
}

function ServiceCard({ slug, title, text, cover }: Service) {
  const href = `/services/${slug}`;
  return (
    <article
      className="c-product group/card relative isolate flex! h-full flex-col gap-fluid-md rounded-lg p-fluid-md pb-fluid-lg! max-md:gap-unit-md max-md:p-unit-md before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-lg before:bg-white before:content-[''] before:origin-center before:transform-gpu before:transition-[transform,scale] before:duration-(--transition-duration-fast) before:ease-bounce md:[@media(hover:hover)]:hover:before:scale-101"
      data-carousel-slide=""
    >
      <Link href={href} className="absolute inset-0 z-1" aria-label={title} />
      <div className="c-product_media aspect-6/5 origin-center overflow-hidden rounded-md">
        <Media image={cover} sizes="(min-width: 1000px) 40vw, 90vw" className="size-full" />
      </div>
      <div className="relative flex flex-col gap-fluid-xs">
        <h3 className="heading-md text-pretty">
          <Link href={href} tabIndex={-1}>
            {title}
          </Link>
        </h3>
        <p className="heading-xs text-pretty text-forest-300 transition-colors duration-(--transition-duration-fast) ease-[var(--ease)] group-focus-within/card:text-forest-500 md:[@media(hover:hover)]:group-hover/card:text-forest-500">
          {text}
        </p>
      </div>
    </article>
  );
}
