"use client";

import { useIsShown, useLinks, useSite, useText, useVideoAt } from "@/components/cms/SiteProvider";
import { ClipRow } from "@/components/sections/ClipRow";
import { PageTop } from "@/components/sections/PageTop";
import { Questions } from "@/components/sections/Questions";
import { Button } from "@/components/ui/Button";
import { ClipCard } from "@/components/ui/ClipCard";
import { IconPills } from "@/components/ui/IconPills";
import { Link } from "@/components/ui/Link";
import { SectionTitle } from "@/components/ui/SectionTitle";
import type { Question } from "@/lib/cms/types";
import type { Service } from "@/lib/page-content";

const costQuestion: Question = { question: "What does it cost?", answer: "", auto: "cost" };

export function ServicePage({ slug }: { slug: string }) {
  const { name: siteName, services, categories } = useSite();
  const { viewPortfolio } = useLinks();
  const text = useText();
  const isShown = useIsShown();
  const video = useVideoAt()(`service.top.${slug}`);
  const service = services.find((item) => item.slug === slug);
  if (!service || service.isHidden)
    return <PageTop title="This page has *moved*." text="We do not offer this at the moment. Tell us what you record, and we find a way." />;

  const { name, recordings, headline, intro, sources, questions } = service;
  const portfolio = viewPortfolio(categories.some(({ id }) => id === service.category) ? service.category : undefined);
  return (
    <main>
      <PageTop title={headline} text={intro} message={`Hi ${siteName}, I would like clips from my ${recordings}.`} video={video} />
      {isShown("service.points") && <Points {...service} />}
      {isShown("service.sources") && sources.length > 0 && (
        <section className="container-sm my-section">
          <SectionTitle
            action={
              <Button href={portfolio.href} variant="white">
                {portfolio.label}
              </Button>
            }
          >
            {text("service.sources.title")}
          </SectionTitle>
          <IconPills items={sources} />
        </section>
      )}
      <ClipRow page="service" />
      {isShown("service.questions") && (
        <Questions title={text("service.questions.title")} items={[...questions.map(([question, answer]) => ({ question, answer })), costQuestion]} />
      )}
      {isShown("service.others") && <OtherServices current={slug} />}
    </main>
  );
}

/** What we take care of, in four short lines */
const Points = ({ points }: Service) => (
  <section className="container-sm mt-fluid-2xl mb-section">
    <h2 className="sr-only">What we take care of</h2>
    <ul className="grid list-none gap-x-fluid-md gap-y-fluid-sm p-0 sm:grid-cols-2 lg:grid-cols-4">
      {points.map(([title, text]) => (
        <li key={title} className="border-t-2 border-ink-500 pt-4">
          <h3 className="heading-sm leading-tight font-semibold text-balance">{title}</h3>
          <p className="text-lg mt-1.5 font-normal text-pretty text-ink-300">{text}</p>
        </li>
      ))}
    </ul>
  </section>
);

function OtherServices({ current }: { current: string }) {
  const { services } = useSite();
  const text = useText();
  const videoAt = useVideoAt();
  return (
    <section className="container-sm my-section">
      <SectionTitle>{text("service.others.title")}</SectionTitle>
      <ul className="grid list-none grid-cols-3 gap-x-gutter gap-y-fluid-sm p-0 max-sm:gap-x-3 sm:grid-cols-6">
        {services
          .filter(({ slug, isHidden }) => slug !== current && !isHidden)
          .map(({ slug, name }) => (
            <li key={slug}>
              <Link href={`/services/${slug}`} className="group/card block">
                <ClipCard video={videoAt(`service.other.${slug}`)} className="max-md:rounded-[14px]! md:rounded-[20px]!" />
                <h3 className="text-lg mt-2.5 leading-tight">{name}</h3>
              </Link>
            </li>
          ))}
      </ul>
    </section>
  );
}
