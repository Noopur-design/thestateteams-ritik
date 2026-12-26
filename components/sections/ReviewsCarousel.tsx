"use client";

import { useSite, useText } from "@/components/cms/SiteProvider";
import { AuthorTile } from "@/components/ui/AuthorTile";
import { Carousel } from "@/components/ui/Carousel";
import { withCaption } from "@/components/ui/withCaption";
import type { Review } from "@/lib/cms/types";

/** Quotes from clients in a row. The section appears once there is one. */
export function ReviewsCarousel() {
  const reviews = useSite().reviews.filter(({ isHidden }) => !isHidden);
  const text = useText();
  if (!reviews.length) return null;
  return (
    <div className="my-section">
      <Carousel trackClassName="py-3" header={<h2 className="heading-title col-span-full">{withCaption(text("home.reviews.title"))}</h2>}>
        {reviews.map((review) => (
          <ReviewCard key={review.id} {...review} />
        ))}
      </Carousel>
    </div>
  );
}

const card = "c-testimonial relative isolate flex! h-full flex-col justify-between gap-fluid-2xl rounded-lg p-fluid-md max-md:gap-fluid-md max-md:p-unit-md";
const background = <div className="c-testimonial_bg pointer-events-none absolute inset-0 -z-1 rounded-lg bg-neutral-500" aria-hidden="true" />;

function ReviewCard({ quote, name, role, photo }: Review) {
  return (
    <article className={card} data-carousel-slide="">
      {background}
      <blockquote className="heading-md relative flex-1 text-pretty md:min-h-[5ch]">
        <q className="quotes not-italic">{quote}</q>
      </blockquote>
      <div className="relative">
        <AuthorTile name={name} role={role} photo={photo} />
      </div>
    </article>
  );
}
