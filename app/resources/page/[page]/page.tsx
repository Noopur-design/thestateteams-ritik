import { ResourcesPage } from "@/components/sections/resources/ResourcesPage";
import { listingMetadata, morePages } from "@/lib/articles";

type Props = { params: Promise<{ page: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => morePages().map((page) => ({ page }));
export const generateMetadata = async ({ params }: Props) => listingMetadata(undefined, Number((await params).page));

export default async function MoreResourcesPage({ params }: Props) {
  return <ResourcesPage page={Number((await params).page)} />;
}
