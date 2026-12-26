import { IconList } from "@/components/ui/IconList";
import { withCaption } from "@/components/ui/withCaption";
import { included } from "@/content/pricing";

/** What every plan includes, in a light green panel under the plans */
export const Included = () => (
  <section id="included" className="container-sm mt-gutter max-sm:mt-3">
    <div className="rounded-lg bg-accent-soft p-[clamp(1.25rem,4vw,4.5rem)]">
      <h2 className="heading-title mb-fluid-lg text-balance">{withCaption("What you get in every *plan*.")}</h2>
      <IconList items={included} className="gap-x-fluid-md gap-y-fluid-md sm:grid-cols-2 lg:grid-cols-4" itemClassName="lg:flex-col" />
    </div>
  </section>
);
