import { StructuredData } from "@/components/layout/StructuredData";
import { EditingStyles } from "@/components/sections/EditingStyles";
import { Hero } from "@/components/sections/home/Hero";
import { Process } from "@/components/sections/home/Process";
import { ServiceTiles } from "@/components/sections/home/ServiceTiles";
import { Included } from "@/components/sections/pricing/Included";
import { PricingExplorer } from "@/components/sections/pricing/PricingExplorer";
import { Questions } from "@/components/sections/Questions";
import { TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { withCaption } from "@/components/ui/withCaption";
import { testimonials } from "@/content/clients";
import { faq } from "@/content/faq";
import { clipTiers, rupees, tierOf } from "@/content/pricing";
import { pageMetadata } from "@/lib/metadata";
import { website } from "@/lib/structured-data";

export const metadata = pageMetadata(
  "/",
  "Video Clipping Service in India",
  `We find the best moments in your podcasts, interviews and streams and cut them into vertical clips. Plans start at ${clipTiers[0]} clips a month, at ${rupees(tierOf(0, clipTiers[0]).pricePerClip)} each.`,
);

export default function HomePage() {
  return (
    <main>
      <StructuredData facts={[website]} />
      <Hero />
      <ServiceTiles />
      <Process />
      <EditingStyles />
      <section id="pricing" className="container-sm mt-section">
        <PricingExplorer>
          <h2 className="heading-title max-w-[17ch] text-balance">{withCaption("The more clips, the *less* each one costs.")}</h2>
        </PricingExplorer>
      </section>
      <Included />
      {testimonials.length > 0 && (
        <div className="container-sm my-section">
          <TestimonialsCarousel items={testimonials} header={<h2 className="heading-title">{withCaption("What clients *say*.")}</h2>} />
        </div>
      )}
      <Questions title="Questions and *answers*." items={faq} />
    </main>
  );
}
