import { ServiceCards } from "@/components/sections/ServiceCards";
import { Button } from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { allServices } from "@/content/links";

/** What we clip */
export const ServiceTiles = () => (
  <section className="container-sm my-section">
    <SectionTitle
      action={
        <Button href={allServices.href} variant="white" className="max-sm:hidden">
          {allServices.label}
        </Button>
      }
    >
      We clip whatever you *record*.
    </SectionTitle>
    <ServiceCards />
  </section>
);
