import { PageTop } from "@/components/sections/PageTop";
import { Questions } from "@/components/sections/Questions";
import { ServicePicture } from "@/components/sections/ServicePicture";
import { IconPills } from "@/components/ui/IconPills";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Link } from "@/components/ui/Link";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { findService, services } from "@/content/services";
import type { Service } from "@/lib/page-content";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { title, description } = findService((await params).slug);
  return pageMetadata(title, description);
}

export default async function ServicePage({ params }: Props) {
  const service = findService((await params).slug);
  const { slug, headline, intro, sources, questions } = service;

  return (
    <main>
      <PageTop title={headline} color="gold" text={intro}>
        <div className="aspect-4/3 overflow-hidden rounded-lg">
          <ServicePicture {...service} />
        </div>
      </PageTop>
      <Points {...service} />
      <section className="container-sm my-section">
        <SectionTitle color="aqua">What you can *send* us.</SectionTitle>
        <IconPills items={sources} />
      </section>
      <Questions title="Questions and *answers*." color="lavender" items={questions.map(([question, answer]) => ({ question, answer }))} />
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
        <li key={title} className="border-t-2 border-forest-500 pt-4">
          <h3 className="heading-sm leading-tight font-semibold text-balance">{title}</h3>
          <p className="text-lg mt-1.5 font-normal text-pretty text-forest-300">{text}</p>
        </li>
      ))}
    </ul>
  </section>
);

const OtherServices = ({ current }: { current: string }) => (
  <section className="container-sm my-section">
    <SectionTitle color="orange">We also *clip* these.</SectionTitle>
    <ul className="grid list-none grid-cols-3 gap-x-gutter gap-y-fluid-sm p-0 max-sm:gap-x-3 sm:grid-cols-6">
      {services
        .filter(({ slug }) => slug !== current)
        .map(({ slug, name, media }) => (
          <li key={slug}>
            <Link href={`/services/${slug}`} className="group/card block">
              <div className="aspect-9/16 overflow-hidden rounded-md">
                <InlineVideo
                  video={media.sample}
                  className="motion-safe:transition-transform motion-safe:duration-(--transition-duration) md:[@media(hover:hover)]:group-hover/card:scale-104"
                />
              </div>
              <h3 className="text-lg mt-2.5 leading-tight">{name}</h3>
            </Link>
          </li>
        ))}
    </ul>
  </section>
);
