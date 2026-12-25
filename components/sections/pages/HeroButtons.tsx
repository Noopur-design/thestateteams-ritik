import { Button } from "@/components/ui/Button";
import { contactSales, startForFree } from "@/content/links";

export const HeroButtons = () => (
  <div className="flex flex-wrap items-center gap-2.5">
    <Button href={startForFree.href} className="enter-pop motion-safe:delay-200">
      <span>{startForFree.label}</span>
    </Button>
    <Button href={contactSales.href} variant="grey" className="enter-pop motion-safe:delay-300">
      <span>{contactSales.label}</span>
    </Button>
  </div>
);
