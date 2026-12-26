"use client";

import { useIsShown, useText, useVideoAt } from "@/components/cms/SiteProvider";
import { ClipRow } from "@/components/sections/ClipRow";
import { EditingStyles } from "@/components/sections/EditingStyles";
import { PageTop } from "@/components/sections/PageTop";
import { ServiceCards } from "@/components/sections/ServiceCards";

export function ServicesPage() {
  const text = useText();
  const isShown = useIsShown();
  return (
    <main>
      <PageTop title={text("services.top.title")} text={text("services.top.text")} video={useVideoAt()("services.top")} />
      <section className="container-sm mt-fluid-xl mb-section">
        <h2 className="sr-only">All services</h2>
        <ServiceCards place="services.card" hasText />
      </section>
      <ClipRow page="services" />
      {isShown("services.styles") && <EditingStyles />}
    </main>
  );
}
