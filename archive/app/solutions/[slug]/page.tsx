import { AdjacentNav } from "@/components/layout/AdjacentNav";
import { IndustryHero } from "@/components/sections/pages/IndustryHero";
import { MoreSolutions } from "@/components/sections/pages/MoreSolutions";
import { PageHero } from "@/components/sections/pages/PageHero";
import { PageSections } from "@/components/sections/pages/PageSections";
import { solutions } from "@/content/solutions";
import { pageMetadata } from "@/lib/metadata";
import { neighboursOf, type Solution } from "@/lib/page-content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => solutions.map(({ slug }) => ({ slug }));

const find = async ({ params }: Props) => {
  const { slug } = await params;
  return solutions.find((solution) => solution.slug === slug)!;
};

export async function generateMetadata(props: Props) {
  const { title, description } = (await find(props)).page.meta;
  return pageMetadata(title, description);
}

export default async function SolutionPage(props: Props) {
  const solution = await find(props);
  const { slug, title, kind, page } = solution;
  const { prev, next } = neighboursOf(solutions, slug);

  return (
    <main>
      <div className="relative" data-adjacent-page="">
        {kind === "industry" ? <IndustryHero solution={solution} /> : <PageHero name={title} hero={page.hero} ratio="1098 / 825" />}
        <PageSections sections={page.sections} />
        <div className="mt-fluid-4xl pb-fluid-4xl md:mt-fluid-5xl md:pb-fluid-5xl" data-adjacent-hide-when="">
          <MoreSolutions current={solution} />
        </div>
      </div>
      <AdjacentNav prev={toTab(prev)} next={toTab(next)} hasBadges />
    </main>
  );
}

const toTab = ({ slug, title, icon: Icon }: Solution) => ({ href: `/solutions/${slug}`, label: title, icon: <Icon strokeWidth={1.75} /> });
