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
      {services.map((service, i) => (
        <ServiceCard key={service.slug} index={i} {...service} />
      ))}
    </Carousel>
  );
}

/** A distinct brand colour for each service, so the row does not read as identical cards */
const cardColors = [
  "var(--color-cyan)",
  "var(--color-coral)",
  "var(--color-butter)",
  "var(--color-lavender)",
  "var(--color-mint)",
  "var(--color-electric)",
  "var(--color-gold)",
];

function ServiceCard({ slug, title, text, cover, icon: Icon, index }: Service & { index: number }) {
  const href = `/services/${slug}`;
  const color = cardColors[index % cardColors.length];
  return (
    <article
      className="c-product group/card relative isolate flex! h-full flex-col gap-fluid-md rounded-lg p-fluid-md pb-fluid-lg! max-md:gap-unit-md max-md:p-unit-md before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-lg before:bg-white before:content-[''] before:origin-center before:transform-gpu before:transition-[transform,scale] before:duration-(--transition-duration-fast) before:ease-bounce md:[@media(hover:hover)]:hover:before:scale-101"
      data-carousel-slide=""
    >
      <Link href={href} className="absolute inset-0 z-1" aria-label={title} />
      <div className="c-product_media relative aspect-6/5 origin-center overflow-hidden rounded-md" style={{ backgroundColor: color }}>
        <Media image={cover} sizes="(min-width: 1000px) 40vw, 90vw" className="size-full" />
        <span
          className="absolute top-3 left-3 z-1 flex size-10 items-center justify-center rounded-md border-2 border-forest-500 text-forest-500 shadow-[2px_2px_0_0_var(--color-forest-500)]"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        >
          <Icon className="size-5" strokeWidth={1.75} />
        </span>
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
