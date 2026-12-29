"use client";

import { useIsShown, useText, useVideoAt } from "@/components/cms/SiteProvider";
import { ClipRow } from "@/components/sections/ClipRow";
import { PageTop } from "@/components/sections/PageTop";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { withCaption } from "@/components/ui/withCaption";

export function AboutPage() {
  const text = useText();
  const isShown = useIsShown();
  const paragraphs = ["about.why.text1", "about.why.text2", "about.why.text3"].map(text).filter(Boolean);
  const points = [1, 2, 3, 4].map((i) => ({ title: text(`about.how${i}.title`), text: text(`about.how${i}.text`) })).filter(({ title }) => title);
  return (
    <main>
      <PageTop title={text("about.top.title")} text={text("about.top.text")} video={useVideoAt()("about.top")} />
      {isShown("about.why") && (
        <section className="container-sm my-section">
          <div className="grid gap-x-fluid-xl gap-y-fluid-sm md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <h2 className="heading-title text-balance md:max-w-[10ch]">{withCaption(text("about.why.title"))}</h2>
            <div className="heading-xs grid max-w-[60ch] gap-[1em] text-pretty text-ink-300">
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>
      )}
      <ClipRow page="about" />
      {isShown("about.how") && (
        <section className="container-sm my-section">
          <SectionTitle>{text("about.how.title")}</SectionTitle>
          <ul className="grid list-none gap-x-fluid-md gap-y-fluid-sm p-0 sm:grid-cols-2 lg:grid-cols-4">
            {points.map((point) => (
              <li key={point.title} className="border-t-2 border-ink-500 pt-4">
                <h3 className="heading-sm leading-tight font-semibold text-balance">{point.title}</h3>
                <p className="text-lg mt-1.5 font-normal text-pretty text-ink-300">{point.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
