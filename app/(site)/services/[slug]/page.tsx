import { StructuredData } from "@/components/layout/StructuredData";
import { ServicePage } from "@/components/pages/ServicePage";
import { services } from "@/content/services";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbs, serviceFacts } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  return pageMetadata(`/services/${(await params).slug}`);
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug)!;
  return (
    <>
      <StructuredData facts={[() => serviceFacts(service), () => breadcrumbs(["Home", "/"], ["Services", "/services"], [service.name, `/services/${slug}`])]} />
      <ServicePage slug={slug} />
    </>
  );
}
