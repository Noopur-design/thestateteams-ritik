import { ResourcesPage } from "@/components/sections/resources/ResourcesPage";
import { categorySlugs, listingMetadata, morePages, type CategorySlug } from "@/lib/articles";

type Props = { params: Promise<{ category: CategorySlug; page: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => categorySlugs.flatMap((category) => morePages(category).map((page) => ({ category, page })));

export async function generateMetadata({ params }: Props) {
  const { category, page } = await params;
  return listingMetadata(category, Number(page));
}

export default async function MoreCategoryPage({ params }: Props) {
  const { category, page } = await params;
  return <ResourcesPage category={category} page={Number(page)} />;
}
