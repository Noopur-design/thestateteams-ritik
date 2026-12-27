import { notFound } from "next/navigation";
import { StructuredData } from "@/components/layout/StructuredData";
import { ServicePage } from "@/components/pages/ServicePage";
import { pageMetadata } from "@/lib/metadata";
import { getSite } from "@/lib/server/site/published";
import { breadcrumbs, serviceFacts } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

/** The panel changes services and hides them, but does not add any */
export const dynamicParams = false;
export const generateStaticParams = async () => (await getSite()).services.map(({ slug }) => ({ slug }));

/** The page of a hidden service says that we do not offer it at the moment, and stays out of search results */
async function find({ params }: Props) {
  const { slug } = await params;
  const site = await getSite();
  const service = site.services.find((item) => item.slug === slug);
  if (!service) notFound();
  return { site, service, path: `/services/${slug}` };
}

export async function generateMetadata(props: Props) {
  const { site, service, path } = await find(props);
  return pageMetadata(site, path, site.seo[path] ?? { title: service.searchTitle, description: service.description }, !service.isHidden);
}

export default async function Page(props: Props) {
  const { service, path } = await find(props);
  return (
    <>
      {!service.isHidden && (
        <StructuredData facts={[() => serviceFacts(service), () => breadcrumbs(["Home", "/"], ["Services", "/services"], [service.name, path])]} />
      )}
      <ServicePage slug={service.slug} />
    </>
  );
}
