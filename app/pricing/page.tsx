import { ComparePlans } from "@/components/sections/pricing/ComparePlans";
import { PlanGrid } from "@/components/sections/pricing/PlanGrid";
import { Questions } from "@/components/sections/Questions";
import { Button } from "@/components/ui/Button";
import { CursorWord } from "@/components/ui/CursorWord";
import { contactTeam, getStarted } from "@/content/links";
import { plans, pricePerMonth, pricingQuestions } from "@/content/pricing";
import { pageMetadata } from "@/lib/metadata";

const [smallest, largest] = [plans[0], plans[plans.length - 1]];

export const metadata = pageMetadata(
  "Pricing: Monthly Video Clipping Plans",
  `Monthly plans from ${smallest.clips} clips at ${pricePerMonth(smallest)} to ${largest.clips} clips at ${pricePerMonth(largest)}, and custom plans for agencies. Editing, captions and quality checks included.`,
);

export default function PricingPage() {
  return (
    <main>
      <Hero />
      <section className="container-sm mt-fluid-2xl">
        <h2 className="sr-only">Plans</h2>
        <PlanGrid entrance />
      </section>
      <div className="mt-fluid-3xl">
        <ComparePlans />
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
        <strong>Plan by volume.</strong> The more clips you need each month, the less each one costs.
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
