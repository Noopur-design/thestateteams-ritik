import { ComparePlans } from "@/components/sections/pricing/ComparePlans";
import { Included } from "@/components/sections/pricing/Included";
import { PricingExplorer } from "@/components/sections/pricing/PricingExplorer";
import { Questions } from "@/components/sections/Questions";
import { Button } from "@/components/ui/Button";
import { CursorWord } from "@/components/ui/CursorWord";
import { contactTeam, getStarted } from "@/content/links";
import { monthlyTotal, pricingQuestions, rupees, tierOf } from "@/content/pricing";
import { pageMetadata } from "@/lib/metadata";

const standardLow = tierOf(0, 100);
const standardHigh = tierOf(0, 500);

export const metadata = pageMetadata(
  "Pricing: Short-Form Video Clipping Plans",
  `Plans from 100 clips at ${rupees(monthlyTotal(standardLow))} to 500 clips at ${rupees(monthlyTotal(standardHigh))} a month, with Standard 30-day and faster Priority 15-day delivery. Editing, captions and quality checks included.`,
);

export default function PricingPage() {
  return (
    <main>
      <Hero />
      <section className="container-sm mt-fluid-2xl">
        <h2 className="sr-only">Plans</h2>
        <PricingExplorer />
      </section>
      <div className="mt-fluid-3xl">
        <ComparePlans />
      </div>
      <div className="mt-fluid-3xl">
        <Included />
      </div>
      <Questions title="Pricing questions" items={pricingQuestions} />
    </main>
  );
}

const Hero = () => (
  <header className="container-sm pt-safe-header">
    <div>
      <h1 className="text-md-medium enter-pop inline-block text-forest-300">Pricing</h1>
    </div>
    <CursorWord playOnVisible className="heading-2xl enter-fade mt-fluid-sm block max-w-[20ch] text-pretty text-forest-500">
      <p>
        <strong>Pay per clip.</strong> Pick your volume, then choose how fast you want it.
      </p>
    </CursorWord>
    <div className="mt-fluid-sm flex flex-wrap items-center gap-2.5">
      <Button href={getStarted.href} className="enter-pop motion-safe:delay-200">
        <span>{getStarted.label}</span>
      </Button>
      <Button href={contactTeam.href} variant="white" className="enter-pop motion-safe:delay-300">
        <span>{contactTeam.label}</span>
      </Button>
    </div>
  </header>
);
