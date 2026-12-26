import { Button } from "@/components/ui/Button";
import { getStarted, viewPricing } from "@/content/links";

export const HeroButtons = () => (
  <div className="flex flex-wrap items-center gap-2.5">
    <Button href={getStarted.href} className="enter-pop motion-safe:delay-200">
      <span>{getStarted.label}</span>
    </Button>
    <Button href={viewPricing.href} variant="grey" className="enter-pop motion-safe:delay-300">
      <span>{viewPricing.label}</span>
    </Button>
  </div>
);
