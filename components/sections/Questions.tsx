"use client";

import { useLinks, useSite, useText } from "@/components/cms/SiteProvider";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { withCaption } from "@/components/ui/withCaption";
import { answerTo } from "@/lib/cms/pricing";
import type { Question } from "@/lib/cms/types";

type Props = {
  /** One word can be marked with *stars* */
  title: string;
  items: Question[];
};

/** A title next to a list of questions that fold open */
export function Questions({ title, items }: Props) {
  const { getStarted } = useLinks();
  const { pricing } = useSite();
  const text = useText();
  // The question about the trial goes together with the trial
  const asked = items.filter(({ auto }) => auto !== "trial" || pricing.trial.isOn);
  if (!asked.length) return null;
  return (
    <section className="container-sm my-section">
      <div className="grid items-start gap-x-fluid-lg gap-y-fluid-lg md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col gap-fluid-md">
          <h2 className="heading-title text-balance md:max-w-[10ch]">{withCaption(title)}</h2>
          <Button href={getStarted.href} variant="white" className="w-fit max-md:hidden">
            {text("button.question")}
          </Button>
        </div>
        <Accordion items={asked.map((item) => ({ question: item.question, answer: answerTo(item, pricing) }))} />
      </div>
    </section>
  );
}
