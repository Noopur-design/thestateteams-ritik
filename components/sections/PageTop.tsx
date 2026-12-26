import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import type { CaptionColor } from "@/components/ui/caption-colors";
import { withCaption } from "@/components/ui/withCaption";
import { getStarted, viewPricing } from "@/content/links";

type Props = {
  /** One word can be marked with *stars* */
  title: string;
  color?: CaptionColor;
  text: string;
  /** A picture or clip on the right */
  children?: ReactNode;
};

/** The top of every page below the home page */
export const PageTop = ({ title, color, text, children }: Props) => (
  <section className="container-sm pt-safe-header">
    <div className="grid items-center gap-x-fluid-xl gap-y-fluid-lg md:grid-cols-2">
      <div className="flex flex-col items-start gap-fluid-sm">
        <h1 className="heading-display text-balance">{withCaption(title, color)}</h1>
        <p className="heading-xs max-w-[40ch] text-pretty text-forest-300">{text}</p>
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
