"use client";

import { useLinks, useText } from "@/components/cms/SiteProvider";
import { ServiceCards } from "@/components/sections/ServiceCards";
import { Button } from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/SectionTitle";

/** What we clip */
export function ServiceTiles() {
  const { allServices, viewPortfolio } = useLinks();
  const text = useText();
  return (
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
        {text("home.services.title")}
      </SectionTitle>
      <ServiceCards place="home.card" />
    </section>
  );
}
