import { Accordion, type AccordionItem } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { withCaption } from "@/components/ui/withCaption";
import { getStarted } from "@/content/links";

type Props = {
  /** One word can be marked with *stars* */
  title: string;
  items: AccordionItem[];
};

/** A title next to a list of questions that fold open */
export const Questions = ({ title, items }: Props) => (
  <section className="container-sm my-section">
    <div className="grid items-start gap-x-fluid-lg gap-y-fluid-lg md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col gap-fluid-md">
        <h2 className="heading-title text-balance md:max-w-[10ch]">{withCaption(title)}</h2>
        <Button href={getStarted.href} variant="white" className="w-fit max-md:hidden">
          Ask us something else
        </Button>
      </div>
      <Accordion items={items} />
    </div>
  </section>
);
