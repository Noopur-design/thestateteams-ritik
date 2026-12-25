import { ResourcesPage } from "@/components/sections/resources/ResourcesPage";
import { categorySlugs, listingMetadata, type CategorySlug } from "@/lib/articles";

type Props = { params: Promise<{ category: CategorySlug }> };

export const dynamicParams = false;
export const generateStaticParams = () => categorySlugs.map((category) => ({ category }));
export const generateMetadata = async ({ params }: Props) => listingMetadata((await params).category, 1);

export default async function CategoryPage({ params }: Props) {
  return <ResourcesPage category={(await params).category} page={1} />;
}
