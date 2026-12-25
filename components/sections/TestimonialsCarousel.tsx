import type { ReactNode } from "react";
import { AuthorTile } from "@/components/ui/AuthorTile";
import { Button } from "@/components/ui/Button";
import { Carousel } from "@/components/ui/Carousel";
import { Media } from "@/components/ui/Media";
import { getTestimonials } from "@/lib/testimonials";
import type { Testimonial } from "@/lib/types";

type Props = {
  /** Names from content/testimonials.json */
  ids: string[];
  /** Usually a <CarouselHeader> or <CarouselButton> */
  header?: ReactNode;
  /** Keeps the quotes inside the page margins on large screens */
  contained?: boolean;
  className?: string;
};

/** Customer quotes in a row */
export function TestimonialsCarousel({ ids, header, contained, className = "my-fluid-xl" }: Props) {
  return (
    <div className={className}>
      <Carousel contained={contained} trackClassName={contained ? "py-0" : "py-3"} header={header}>
        {getTestimonials(ids).map((item) => (
          <TestimonialCard key={item.quote} {...item} />
        ))}
      </Carousel>
    </div>
  );
}

/** One centred button above the quotes */
export const CarouselButton = ({ href, children }: { href: string; children: ReactNode }) => (
  <div className="col-span-full flex justify-center">
    <Button href={href} variant="white">
      <span>{children}</span>
    </Button>
  </div>
);

function TestimonialCard({ quote, name, role, photo, logo }: Testimonial) {
  return (
    <article
      className="c-testimonial relative isolate flex! h-full flex-col justify-between gap-fluid-2xl rounded-lg p-fluid-md max-md:gap-fluid-md max-md:p-unit-md"
      data-carousel-slide=""
    >
      <div className="c-testimonial_bg pointer-events-none absolute inset-0 -z-1 rounded-lg bg-neutral-500" aria-hidden="true" />
      <div className="relative flex flex-col gap-fluid-sm">
        {logo && (
          <div className="c-testimonial_logo size-17 shrink-0 overflow-hidden rounded-md bg-white max-md:size-15">
            <Media image={logo} sizes="68px" className="size-full" imageClassName="object-contain!" />
          </div>
        )}
        <blockquote className="heading-md flex-1 text-pretty md:min-h-[5ch]">
          <q className="quotes not-italic">{quote}</q>
        </blockquote>
      </div>
      <div className="relative">
        <AuthorTile name={name} role={role} photo={photo} />
      </div>
    </article>
  );
}
