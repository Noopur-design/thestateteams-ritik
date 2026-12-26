"use client";

import { useSite, useText } from "@/components/cms/SiteProvider";
import { IconList } from "@/components/ui/IconList";
import { withCaption } from "@/components/ui/withCaption";

/** What every plan includes, in a light green panel under the plans */
export function Included() {
  const { included } = useSite();
  const text = useText();
  if (!included.length) return null;
  return (
    <section id="included" className="container-sm mt-gutter max-sm:mt-3">
      <div className="rounded-lg bg-accent-soft p-[clamp(1.25rem,4vw,4.5rem)]">
        <h2 className="heading-title mb-fluid-lg text-balance">{withCaption(text("included.title"))}</h2>
        <IconList items={included} className="gap-x-fluid-md gap-y-fluid-md sm:grid-cols-2 lg:grid-cols-4" itemClassName="lg:flex-col" />
      </div>
    </section>
  );
}
