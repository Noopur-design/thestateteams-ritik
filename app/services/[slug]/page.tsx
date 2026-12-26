import { AdjacentNav } from "@/components/layout/AdjacentNav";
import { PageTop } from "@/components/sections/PageTop";
import { Questions } from "@/components/sections/Questions";
import { IconPills } from "@/components/ui/IconPills";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Link } from "@/components/ui/Link";
import { Media } from "@/components/ui/Media";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { findService, services } from "@/content/services";
import { pageMetadata } from "@/lib/metadata";
import { neighboursOf, type Service } from "@/lib/page-content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { title, description } = findService((await params).slug);
  return pageMetadata(title, description);
}

export default async function ServicePage({ params }: Props) {
  const service = findService((await params).slug);
  const { slug, headline, intro, media, questions } = service;
  const { prev, next } = neighboursOf(services, slug);

  return (
    <main>
      <div className="relative" data-adjacent-page="">
        <PageTop title={headline} color="gold" text={intro}>
          <div className="aspect-4/3 overflow-hidden rounded-lg bg-neutral-500" data-adjacent-sheet-target="">
            <InlineVideo video={media.hero} />
          </div>
        </PageTop>
        <Points {...service} />
        <Sources {...service} />
        <Questions title="Good to *know*." color="lavender" items={questions.map(([question, answer]) => ({ question, answer }))} />
        <OtherServices current={slug} />
      </div>
      <AdjacentNav prev={toTab(prev)} next={toTab(next)} />
    </main>
  );
}

const toTab = ({ slug, title, icon: Icon }: Service) => ({ href: `/services/${slug}`, label: title, icon: <Icon strokeWidth={1.75} /> });

/** The sample clip next to what we take care of */
const Points = ({ points, media, color }: Service) => (
  <section className="container-sm my-section">
    <div className="grid items-center gap-x-fluid-xl gap-y-fluid-lg sm:grid-cols-2">
      <div className="flex justify-center rounded-lg p-[7%]" style={{ backgroundColor: color }}>
        <div className="aspect-9/16 w-[54%] overflow-hidden rounded-lg shadow-[0_20px_60px_rgba(6,25,26,0.28)]">
          <InlineVideo video={media.sample} />
        </div>
      </div>
      <div>
        <h2 className="sr-only">What we take care of</h2>
        <ul className="flex list-none flex-col p-0">
          {points.map(([title, text]) => (
            <li key={title} className="border-forest-500/15 py-fluid-sm not-first:border-t">
              <h3 className="heading-md leading-tight">{title}</h3>
              <p className="text-lg mt-1.5 font-normal text-pretty text-forest-300">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

const Sources = ({ sources }: Service) => (
  <section className="container-sm my-section">
    <SectionTitle color="aqua">What you can *send* us.</SectionTitle>
    <IconPills items={sources} />
  </section>
);

const OtherServices = ({ current }: { current: string }) => (
  <section className="container-sm my-section" data-adjacent-hide-when="">
    <SectionTitle color="orange">We also *clip* these.</SectionTitle>
    <ul className="grid list-none grid-cols-2 gap-x-gutter gap-y-fluid-sm p-0 max-sm:gap-x-3 sm:grid-cols-3 lg:grid-cols-6">
      {services
        .filter(({ slug }) => slug !== current)
        .map(({ slug, name, media }) => (
          <li key={slug}>
            <Link href={`/services/${slug}`} className="group/card block">
              <div className="aspect-6/5 overflow-hidden rounded-md">
                <Media
                  image={media.cover}
                  sizes="(min-width: 1200px) 15vw, 45vw"
                  className="size-full motion-safe:transition-transform motion-safe:duration-(--transition-duration) md:[@media(hover:hover)]:group-hover/card:scale-106"
                />
              </div>
              <h3 className="text-lg mt-2.5 leading-tight">{name}</h3>
            </Link>
          </li>
        ))}
    </ul>
  </section>
);
