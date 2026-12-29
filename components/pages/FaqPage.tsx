"use client";

import { useLinks, useSite, useText } from "@/components/cms/SiteProvider";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { withCaption } from "@/components/ui/withCaption";
import { answerTo } from "@/lib/cms/pricing";

export function FaqPage() {
  const { questions, pricing } = useSite();
  const { getStarted } = useLinks();
  const text = useText();
  const groups = (["home", "sending", "pricing"] as const)
    .map((key) => ({
      key,
      title: text(`faq.${key}.title`),
      // The question about the trial goes together with the trial
      items: questions[key].filter(({ auto }) => auto !== "trial" || pricing.trial.isOn),
    }))
    .filter(({ items }) => items.length);
  return (
    <main>
      <section className="container-sm mb-section pt-safe-header">
        <header className="mb-fluid-xl flex flex-wrap items-end justify-between gap-x-fluid-lg gap-y-fluid-sm">
          <div className="flex flex-col gap-fluid-xs">
            <h1 className="heading-display text-balance">{withCaption(text("faq.top.title"))}</h1>
            <p className="heading-xs max-w-[46ch] text-pretty text-ink-300">{text("faq.top.text")}</p>
          </div>
          <Button href={getStarted.href} variant="white">
            {text("button.question")}
          </Button>
        </header>
        <div className="grid gap-fluid-xl">
          {groups.map(({ key, title, items }) => (
            <section key={key} className="grid items-start gap-x-fluid-lg gap-y-fluid-sm md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
              <h2 className="heading-lg text-balance">{title}</h2>
              <Accordion items={items.map((item) => ({ question: item.question, answer: answerTo(item, pricing) }))} />
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}
