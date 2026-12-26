"use client";

import { useSite, useText } from "@/components/cms/SiteProvider";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { StepList } from "@/components/ui/StepList";

/** What happens after somebody writes to us */
export function NextSteps() {
  const { nextSteps } = useSite();
  const text = useText();
  if (!nextSteps.length) return null;
  return (
    <section className="container-sm my-section">
      <SectionTitle>{text("contact.next.title")}</SectionTitle>
      <StepList items={nextSteps} />
    </section>
  );
}
