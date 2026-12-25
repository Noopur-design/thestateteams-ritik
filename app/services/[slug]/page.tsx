import { AdjacentNav } from "@/components/layout/AdjacentNav";
import { MoreServices } from "@/components/sections/pages/MoreServices";
import { PageHero } from "@/components/sections/pages/PageHero";
import { PageSections } from "@/components/sections/pages/PageSections";
import { findService, services } from "@/content/services";
import { pageMetadata } from "@/lib/metadata";
import { neighboursOf, type Service } from "@/lib/page-content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { title, description } = findService((await params).slug).page.meta;
  return pageMetadata(title, description);
}

export default async function ServicePage({ params }: Props) {
  const { slug, title, page } = findService((await params).slug);
  const { prev, next } = neighboursOf(services, slug);

  return (
    <main>
      <div className="relative" data-adjacent-page="">
        <PageHero name={title} hero={page.hero} ratio="1098 / 825" />
        <PageSections sections={page.sections} />
        <div className="mt-fluid-4xl pb-fluid-4xl md:mt-fluid-5xl md:pb-fluid-5xl" data-adjacent-hide-when="">
          <MoreServices current={slug} />
        </div>
      </div>
      <AdjacentNav prev={toTab(prev)} next={toTab(next)} />
    </main>
  );
}

const toTab = ({ slug, title, icon: Icon }: Service) => ({ href: `/services/${slug}`, label: title, icon: <Icon strokeWidth={1.75} /> });
