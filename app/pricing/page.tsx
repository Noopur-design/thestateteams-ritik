import { Included } from "@/components/sections/pricing/Included";
import { PricingExplorer } from "@/components/sections/pricing/PricingExplorer";
import { RateTable } from "@/components/sections/pricing/RateTable";
import { Questions } from "@/components/sections/Questions";
import { withCaption } from "@/components/ui/withCaption";
import { monthlyTotal, pricingQuestions, rupees, tierOf } from "@/content/pricing";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Pricing: Short-Form Video Clipping Plans",
  `Plans from 100 clips at ${rupees(monthlyTotal(tierOf(0, 100)))} to 500 clips at ${rupees(monthlyTotal(tierOf(0, 500)))} a month, with Standard 30-day and faster Priority 15-day delivery. Editing, captions and quality checks included.`,
);

export default function PricingPage() {
  return (
    <main>
      <section className="container-sm pt-safe-header">
        <PricingExplorer>
          <div className="flex flex-col gap-fluid-xs">
            <h1 className="heading-display">{withCaption("One price per *clip*.", "gold")}</h1>
            <p className="heading-xs text-forest-300">Pick a volume, then how fast you need it.</p>
          </div>
        </PricingExplorer>
      </section>
      <Included />
      <RateTable />
      <Questions title="Pricing *questions*." color="lavender" items={pricingQuestions} />
    </main>
  );
}
