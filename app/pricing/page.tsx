import { Included } from "@/components/sections/pricing/Included";
import { PricingExplorer } from "@/components/sections/pricing/PricingExplorer";
import { RateTable } from "@/components/sections/pricing/RateTable";
import { Questions } from "@/components/sections/Questions";
import { withCaption } from "@/components/ui/withCaption";
import { monthlyTotal, pricingQuestions, rupees, tierOf } from "@/content/pricing";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Pricing: Short-Form Video Clipping Plans",
  `Monthly plans from 100 clips at ${rupees(monthlyTotal(tierOf(0, 100)))}. Standard delivery within 30 days, or Priority within 15. Editing, captions and quality checks included.`,
);

export default function PricingPage() {
  return (
    <main>
      <section className="container-sm pt-safe-header">
        <PricingExplorer>
          <div className="flex flex-col gap-fluid-xs">
            <h1 className="heading-display text-balance">{withCaption("You pay per *clip*.", "gold")}</h1>
            <p className="heading-xs text-pretty text-forest-300">The more you order, the less each one costs.</p>
          </div>
        </PricingExplorer>
      </section>
      <Included />
      <RateTable />
      <Questions title="Questions about *pricing*." color="lavender" items={pricingQuestions} />
    </main>
  );
}
