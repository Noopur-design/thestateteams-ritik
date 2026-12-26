import { StructuredData } from "@/components/layout/StructuredData";
import { Included } from "@/components/sections/pricing/Included";
import { PricingExplorer } from "@/components/sections/pricing/PricingExplorer";
import { RateTable } from "@/components/sections/pricing/RateTable";
import { Questions } from "@/components/sections/Questions";
import { withCaption } from "@/components/ui/withCaption";
import { clipTiers, deliveryModes, monthlyTotal, pricingQuestions, rupees, tierOf } from "@/content/pricing";
import { pageMetadata } from "@/lib/metadata";
import { plans } from "@/lib/structured-data";

const cheapest = deliveryModes[0].tiers.at(-1)!;
const smallest = clipTiers[0];

export const metadata = pageMetadata(
  "/pricing",
  `Video Clipping Prices: ${rupees(cheapest.pricePerClip)} to ${rupees(tierOf(1, smallest).pricePerClip)} per Clip`,
  `Monthly plans for ${smallest} to ${cheapest.clips} clips. ${smallest} clips cost ${rupees(monthlyTotal(tierOf(0, smallest)))} within ${tierOf(0, smallest).days} days, or ${rupees(monthlyTotal(tierOf(1, smallest)))} within ${tierOf(1, smallest).days}. The more you order, the less each one costs.`,
);

export default function PricingPage() {
  return (
    <main>
      <StructuredData facts={[plans]} />
      <section className="container-sm pt-safe-header">
        <PricingExplorer hasDetails>
          <div className="flex flex-col gap-fluid-xs">
            <h1 className="heading-display text-balance">{withCaption("You pay per *clip*.")}</h1>
            <p className="heading-xs text-pretty text-ink-300">The more you order, the less each one costs.</p>
          </div>
        </PricingExplorer>
      </section>
      <Included />
      <RateTable />
      <Questions title="Questions about *pricing*." items={pricingQuestions} />
    </main>
  );
}
