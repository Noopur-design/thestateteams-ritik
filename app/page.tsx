import { CarouselHeader } from "@/components/sections/CarouselHeader";
import { EditingStyles } from "@/components/sections/EditingStyles";
import { Audience } from "@/components/sections/home/Audience";
import { FromTo } from "@/components/sections/home/FromTo";
import { HeroCarousel } from "@/components/sections/home/HeroCarousel";
import { HowWeWork } from "@/components/sections/home/HowWeWork";
import { Intro } from "@/components/sections/home/Intro";
import { OneHome } from "@/components/sections/home/OneHome";
import { Values } from "@/components/sections/home/Values";
import { Included } from "@/components/sections/pricing/Included";
import { PricingExplorer } from "@/components/sections/pricing/PricingExplorer";
import { Questions } from "@/components/sections/Questions";
import { ServicesCarousel } from "@/components/sections/ServicesCarousel";
import { TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { Button } from "@/components/ui/Button";
import { testimonials } from "@/content/clients";
import { faq } from "@/content/faq";
import { allServices } from "@/content/links";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "ClipBomber: Short-Form Video Editing Agency",
  "A short-form video editing agency for creators, brands and agencies. We turn long videos into vertical clips — clip selection, editing, captions and delivery handled by our team.",
);

const sectionSpace = "my-fluid-4xl md:my-fluid-5xl";

export default function HomePage() {
  return (
    <main>
      <HeroCarousel />
      <Intro />
      <FromTo />

      <div className={sectionSpace}>
        <ServicesCarousel
          title="Clipping services for every kind of long video."
          action={
            <Button href={allServices.href} variant="white">
              {allServices.label}
            </Button>
          }
        />
      </div>

      <HowWeWork />

      <EditingStyles />

      <div className={sectionSpace}>
        <Values />
      </div>

      <div className={sectionSpace}>
        <Audience />
      </div>

      <section id="pricing" className={`container-sm ${sectionSpace}`}>
        <header className="mb-fluid-xl grid gap-x-gutter gap-y-fluid-md max-sm:grid-cols-1 sm:grid-cols-14">
          <CarouselHeader
            action={
              <Button href="/pricing" variant="white">
                Compare Plans
              </Button>
            }
          >
            <h2 className="text-pretty">Simple monthly plans, priced per clip.</h2>
          </CarouselHeader>
        </header>
        <PricingExplorer />
      </section>
      <Included />

      {testimonials.length > 0 && (
        <div className={sectionSpace}>
          <TestimonialsCarousel
            items={testimonials}
            header={
              <CarouselHeader>
                <h2>What our clients say.</h2>
              </CarouselHeader>
            }
          />
        </div>
      )}

      <OneHome />
      <Questions title="Frequently asked questions" items={faq} />
    </main>
  );
}
