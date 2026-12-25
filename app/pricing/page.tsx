import type { CSSProperties } from "react";
import { BillingProvider, BillingSwitch } from "@/components/sections/pricing/Billing";
import { ComparePlans } from "@/components/sections/pricing/ComparePlans";
import { PlanCard } from "@/components/sections/pricing/PlanCard";
import { plans, questions } from "@/components/sections/pricing/plans";
import { Questions } from "@/components/sections/Questions";
import { Button } from "@/components/ui/Button";
import { CursorWord } from "@/components/ui/CursorWord";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Slate Pricing: Start Free, Scale with Your Team | Slate",
  "Start free on Pro at $99 per seat per month. Sales-led plans add seats, multiple Brand Hubs, pooled AI usage, and dedicated support, priced on your operation.",
);

export default function PricingPage() {
  return (
    <main>
      <Hero />
      <BillingProvider>
        <section className="container-sm mt-fluid-2xl">
          <div className="enter-fade-up mb-fluid-sm flex justify-center">
            <BillingSwitch />
          </div>
          <div className="grid grid-cols-1 gap-gutter md:grid-cols-2">
            {plans.map((plan, i) => (
              <div
                key={plan.name}
                className="enter-fade-up h-full motion-safe:delay-[var(--enter-delay)]"
                style={{ "--enter-delay": `${(i + 2) / 10}s` } as CSSProperties}
              >
                <PlanCard {...plan} />
              </div>
            ))}
          </div>
        </section>
        <div className="mt-fluid-3xl">
          <ComparePlans />
        </div>
      </BillingProvider>
      <Questions title="Pricing questions" items={questions} />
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
        <strong>Start free.</strong> Upgrade when your team needs more seats, more brand control, or more room to create.
      </p>
    </CursorWord>
    <div className="mt-fluid-sm flex flex-wrap items-center gap-2.5">
      <Button href="https://app.slateteams.com/onboarding" className="enter-pop motion-safe:delay-200">
        <span>Start for free</span>
      </Button>
      <Button href="/get-in-touch" variant="white" className="enter-pop motion-safe:delay-300">
        <span>Contact sales</span>
      </Button>
    </div>
  </header>
);
