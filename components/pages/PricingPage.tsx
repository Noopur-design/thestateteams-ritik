"use client";

import { useIsShown, useSite, useText } from "@/components/cms/SiteProvider";
import { ClipRow } from "@/components/sections/ClipRow";
import { Included } from "@/components/sections/pricing/Included";
import { PricingExplorer } from "@/components/sections/pricing/PricingExplorer";
import { RateTable } from "@/components/sections/pricing/RateTable";
import { Questions } from "@/components/sections/Questions";
import { withCaption } from "@/components/ui/withCaption";

export function PricingPage() {
  const { questions } = useSite();
  const text = useText();
  const isShown = useIsShown();
  return (
    <main>
      <section className="container-sm pt-safe-header">
        <PricingExplorer hasDetails>
          <div className="flex flex-col gap-fluid-xs">
            <h1 className="heading-display text-balance">{withCaption(text("pricing.top.title"))}</h1>
            <p className="heading-xs text-pretty text-ink-300">{text("pricing.top.text")}</p>
          </div>
        </PricingExplorer>
      </section>
      {isShown("pricing.included") && <Included />}
      <ClipRow page="pricing" />
      {isShown("pricing.table") && <RateTable />}
      {isShown("pricing.questions") && <Questions title={text("pricing.questions.title")} items={questions.pricing} />}
    </main>
  );
}
