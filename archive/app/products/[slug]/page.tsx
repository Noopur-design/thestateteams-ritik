import { AdjacentNav } from "@/components/layout/AdjacentNav";
import { PageHero } from "@/components/sections/pages/PageHero";
import { PageSections } from "@/components/sections/pages/PageSections";
import { ProductsCarousel } from "@/components/sections/ProductsCarousel";
import { products } from "@/content/products";
import { pageMetadata } from "@/lib/metadata";
import { neighboursOf, type Product } from "@/lib/page-content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));

const find = async ({ params }: Props) => {
  const { slug } = await params;
  return products.find((product) => product.slug === slug)!;
};

export async function generateMetadata(props: Props) {
  const { title, description } = (await find(props)).page.meta;
  return pageMetadata(title, description);
}

export default async function ProductPage(props: Props) {
  const { slug, title, isNew, page } = await find(props);
  const { prev, next } = neighboursOf(products, slug);

  return (
    <main>
      <div className="relative" data-adjacent-page="">
        <PageHero name={title} badge={isNew ? "New" : undefined} hero={page.hero} />
        <PageSections sections={page.sections} />
        <div className="my-fluid-4xl" data-adjacent-hide-when="">
          <ProductsCarousel title="There's even more to Slate" slugs={products.map((product) => product.slug).filter((other) => other !== slug)} />
        </div>
      </div>
      <AdjacentNav prev={toTab(prev)} next={toTab(next)} hasBadges />
    </main>
  );
}

const toTab = ({ slug, title, icon: Icon, isNew }: Product) => ({
  href: `/products/${slug}`,
  label: title,
  icon: <Icon strokeWidth={1.75} />,
  badge: isNew ? "New" : undefined,
});
