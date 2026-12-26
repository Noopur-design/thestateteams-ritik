import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { withCaption } from "@/components/ui/withCaption";
import { getStarted, viewPricing } from "@/content/links";

type Props = {
  /** One word can be marked with *stars* */
  title: string;
  text: string;
  /** A picture or clip on the right */
  children?: ReactNode;
};

/** The top of every page below the home page */
export const PageTop = ({ title, text, children }: Props) => (
  <section className="container-sm pt-safe-header">
    <div className="grid items-center gap-x-fluid-lg gap-y-fluid-lg sm:grid-cols-2">
      <div className="flex flex-col items-start gap-fluid-sm">
        <h1 className="heading-display text-balance">{withCaption(title)}</h1>
        <p className="heading-xs max-w-[40ch] text-pretty text-ink-300">{text}</p>
        <div className="mt-1 flex flex-wrap gap-2.5">
          <Button href={getStarted.href} className="enter-pop motion-safe:delay-200">
            {getStarted.label}
          </Button>
          <Button href={viewPricing.href} variant="white" className="enter-pop motion-safe:delay-300">
            {viewPricing.label}
          </Button>
        </div>
      </div>
      {children}
    </div>
  </section>
);
