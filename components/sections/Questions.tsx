import { Accordion, type AccordionItem } from "@/components/ui/Accordion";
import type { CaptionColor } from "@/components/ui/caption-colors";
import { withCaption } from "@/components/ui/withCaption";

/** A list of questions that fold open. One word of the title can be marked with *stars*. */
export const Questions = ({ title, color, items }: { title: string; color?: CaptionColor; items: AccordionItem[] }) => (
  <section className="container-sm my-section">
    <div className="mx-auto max-w-[62rem]">
      <h2 className="heading-title mb-fluid-lg text-center text-balance">{withCaption(title, color)}</h2>
      <Accordion items={items} />
    </div>
  </section>
);
