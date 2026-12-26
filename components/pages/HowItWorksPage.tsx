"use client";

import { useIsShown, useSite, useText, useVideoAt } from "@/components/cms/SiteProvider";
import { ClipRow } from "@/components/sections/ClipRow";
import { PageTop } from "@/components/sections/PageTop";
import { Questions } from "@/components/sections/Questions";
import { IconList } from "@/components/ui/IconList";
import { StepList } from "@/components/ui/StepList";
import { withCaption } from "@/components/ui/withCaption";

export function HowItWorksPage() {
  const { steps, helpful, questions } = useSite();
  const text = useText();
  const isShown = useIsShown();
  return (
    <main>
      <PageTop title={text("how.top.title")} text={text("how.top.text")} video={useVideoAt()("how.top")} />
      {isShown("how.steps") && (
        <section className="container-sm my-section">
          <h2 className="sr-only">The steps</h2>
          <StepList items={steps.map(({ title, full }) => ({ title, text: full }))} />
        </section>
      )}
      <ClipRow page="how" />
      {isShown("how.helpful") && helpful.length > 0 && (
        <section className="container-sm my-section">
          <div className="grid gap-x-fluid-xl gap-y-fluid-lg rounded-lg bg-ink-500 p-[clamp(1.25rem,4vw,4.5rem)] text-white selection:bg-neutral-300! selection:text-ink-500! md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div className="flex flex-col gap-fluid-sm">
              <h2 className="heading-title text-balance">{withCaption(text("how.helpful.title"))}</h2>
              <p className="heading-xs max-w-[30ch] text-pretty text-ink-200">{text("how.helpful.text")}</p>
            </div>
            <IconList items={helpful} itemClassName="border-t border-white/15 py-fluid-sm first:border-t-0 first:pt-0 last:pb-0" />
          </div>
        </section>
      )}
      {isShown("how.questions") && <Questions title={text("how.questions.title")} items={questions.sending} />}
    </main>
  );
}
