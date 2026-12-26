import { StructuredData } from "@/components/layout/StructuredData";
import { PageTop } from "@/components/sections/PageTop";
import { Questions } from "@/components/sections/Questions";
import { Button } from "@/components/ui/Button";
import { ClipCard } from "@/components/ui/ClipCard";
import { IconPills } from "@/components/ui/IconPills";
import { Link } from "@/components/ui/Link";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { viewPortfolio } from "@/content/links";
import { categoryId } from "@/content/portfolio";
import { costQuestion } from "@/content/pricing";
import { findService, services } from "@/content/services";
import { site } from "@/content/site";
import type { Service } from "@/lib/page-content";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbs, serviceFacts } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug, searchTitle, description } = findService((await params).slug);
  return pageMetadata(`/services/${slug}`, searchTitle, description);
}

export default async function ServicePage({ params }: Props) {
  const service = findService((await params).slug);
  const { slug, name, recordings, headline, intro, media, sources, questions } = service;
  const portfolio = viewPortfolio(categoryId(name));

  return (
    <main>
      <StructuredData
        facts={[() => serviceFacts(service), () => breadcrumbs(["Home", "/"], ["Services", "/services"], [name, `/services/${slug}`])]}
      />
      <PageTop title={headline} text={intro} message={`Hi ${site.name}, I would like clips from my ${recordings}.`} video={media} />
      <Points {...service} />
      <section className="container-sm my-section">
        <SectionTitle
          action={
            <Button href={portfolio.href} variant="white">
              {portfolio.label}
            </Button>
          }
        >
          What you can *send* us.
        </SectionTitle>
        <IconPills items={sources} />
      </section>
      <Questions title="Questions and *answers*." items={[...questions.map(([question, answer]) => ({ question, answer })), costQuestion]} />
      <OtherServices current={slug} />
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

const OtherServices = ({ current }: { current: string }) => (
  <section className="container-sm my-section">
    <SectionTitle>We also *clip* these.</SectionTitle>
    <ul className="grid list-none grid-cols-3 gap-x-gutter gap-y-fluid-sm p-0 max-sm:gap-x-3 sm:grid-cols-6">
      {services
        .filter(({ slug }) => slug !== current)
        .map(({ slug, name, media }) => (
          <li key={slug}>
            <Link href={`/services/${slug}`} className="group/card block">
              <ClipCard video={media} className="max-md:rounded-[14px]! md:rounded-[20px]!" />
              <h3 className="text-lg mt-2.5 leading-tight">{name}</h3>
            </Link>
          </li>
        ))}
    </ul>
  </section>
);
