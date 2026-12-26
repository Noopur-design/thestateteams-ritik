import { EditingStyles } from "@/components/sections/EditingStyles";
import { Hero } from "@/components/sections/home/Hero";
import { Process } from "@/components/sections/home/Process";
import { ServiceTiles } from "@/components/sections/home/ServiceTiles";
import { Included } from "@/components/sections/pricing/Included";
import { PricingExplorer } from "@/components/sections/pricing/PricingExplorer";
import { Questions } from "@/components/sections/Questions";
import { TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { Media } from "@/components/ui/Media";
import { withCaption } from "@/components/ui/withCaption";
import { testimonials } from "@/content/clients";
import { faq } from "@/content/faq";
import { portfolioMedia } from "@/content/media";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "ClipBomber: Short-Form Video Editing Agency",
  "A short-form video editing agency. We find the best moments in your podcasts, interviews and streams, and cut them into vertical clips.",
);

export default function HomePage() {
  return (
    <main>
      <Hero />
      <ServiceTiles />
      <Process />
      <EditingStyles />
      <section id="pricing" className="container-sm mt-section">
        <PricingExplorer>
          <h2 className="heading-title max-w-[17ch] text-balance">{withCaption("The more clips, the *less* each one costs.", "gold")}</h2>
        </PricingExplorer>
      </section>
      <Included />
      {testimonials.length > 0 && (
        <div className="container-sm my-section">
          <TestimonialsCarousel items={testimonials} header={<h2 className="heading-title">{withCaption("What clients *say*.", "lavender")}</h2>} />
        </div>
      )}
      <Questions title="Questions and *answers*." color="aqua" items={faq}>
        <div className="ml-3 h-60 w-fit -rotate-6 overflow-hidden rounded-md shadow-[0_14px_40px_rgba(6,25,26,0.22)]">
          <Media image={portfolioMedia[1]} alt="" sizes="200px" className="aspect-4/5 h-full" />
        </div>
      </Questions>
    </main>
  );
}
