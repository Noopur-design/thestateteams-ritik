import { Accordion, type AccordionItem } from "@/components/ui/Accordion";

/** A title next to a list of questions that fold open */
export const Questions = ({ title, items }: { title: string; items: AccordionItem[] }) => (
  <section className="container-sm my-fluid-3xl">
    <div className="grid grid-cols-1 gap-fluid-2xl md:grid-cols-2 md:gap-gutter">
      <h2 className="heading-md max-w-[20ch] text-pretty text-forest-500 md:pt-2">{title}</h2>
      <Accordion items={items} />
    </div>
  </section>
);
