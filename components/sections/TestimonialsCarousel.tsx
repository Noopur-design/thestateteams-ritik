import clsx from "clsx";
import { Quote } from "lucide-react";
import type { ReactNode } from "react";
import { AuthorTile } from "@/components/ui/AuthorTile";
import { Carousel } from "@/components/ui/Carousel";
import { Media } from "@/components/ui/Media";
import type { Testimonial } from "@/lib/types";

type Props = {
  /** Quotes from content/clients.ts. Without any, empty cards keep their place. */
  items: Testimonial[];
  /** Usually a <CarouselHeader> */
  header?: ReactNode;
};

/** Quotes from clients in a row */
export const TestimonialsCarousel = ({ items, header }: Props) => (
  <Carousel trackClassName="py-3" header={header}>
    {items.length ? items.map((item) => <TestimonialCard key={item.quote} {...item} />) : [1, 2, 3, 4].map((i) => <EmptyCard key={i} />)}
  </Carousel>
);

const card = "c-testimonial relative isolate flex! h-full flex-col justify-between gap-fluid-2xl rounded-lg p-fluid-md max-md:gap-fluid-md max-md:p-unit-md";
const background = <div className="c-testimonial_bg pointer-events-none absolute inset-0 -z-1 rounded-lg bg-neutral-500" aria-hidden="true" />;
const logoBox = "c-testimonial_logo size-17 shrink-0 overflow-hidden rounded-md bg-white max-md:size-15";

/** PLACEHOLDER: gray lines where a quote will be. Disappears once content/clients.ts has a real one. */
const EmptyCard = () => (
  <article className={card} data-carousel-slide="">
    {background}
    <div className="relative flex flex-col gap-fluid-sm" aria-hidden="true">
      <div className={clsx(logoBox, "flex items-center justify-center text-forest-200")}>
        <Quote className="size-7" strokeWidth={1.75} />
      </div>
      <div className="flex flex-col gap-3 *:h-6 *:rounded-full *:bg-white/70">
        <div className="w-full" />
        <div className="w-11/12" />
        <div className="w-full" />
        <div className="w-7/12" />
      </div>
    </div>
    <div className="relative">
      <AuthorTile name="Client name" role="Role, company" />
    </div>
  </article>
);

function TestimonialCard({ quote, name, role, photo, logo }: Testimonial) {
  return (
    <article className={card} data-carousel-slide="">
      {background}
      <div className="relative flex flex-col gap-fluid-sm">
        {logo && (
          <div className={logoBox}>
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
