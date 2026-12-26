import type { ReactNode } from "react";
import { Accordion, type AccordionItem } from "@/components/ui/Accordion";
import type { CaptionColor } from "@/components/ui/caption-colors";
import { withCaption } from "@/components/ui/withCaption";

type Props = {
  /** One word can be marked with *stars* */
  title: string;
  color?: CaptionColor;
  items: AccordionItem[];
  /** A picture under the title, on large screens */
  children?: ReactNode;
};

/** A title next to a list of questions that fold open */
export const Questions = ({ title, color, items, children }: Props) => (
  <section className="container-sm my-section">
    <div className="grid items-start gap-x-fluid-lg gap-y-fluid-lg md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col gap-fluid-md">
        <h2 className="heading-title text-balance md:max-w-[10ch]">{withCaption(title, color)}</h2>
        {children && <div className="max-md:hidden">{children}</div>}
      </div>
      <Accordion items={items} />
    </div>
  </section>
);
