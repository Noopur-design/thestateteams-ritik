import { ServiceCards } from "@/components/sections/ServiceCards";
import { Button } from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { allServices, viewPortfolio } from "@/content/links";

/** What we clip */
export const ServiceTiles = () => (
  <section className="container-sm my-section">
    <SectionTitle
      action={
        <div className="flex flex-wrap gap-2.5">
          <Button href={viewPortfolio().href} variant="white">
            {viewPortfolio().label}
          </Button>
          <Button href={allServices.href} variant="white" className="max-sm:hidden">
            {allServices.label}
          </Button>
        </div>
      }
    >
      We clip whatever you *record*.
    </SectionTitle>
    <ServiceCards />
  </section>
);
