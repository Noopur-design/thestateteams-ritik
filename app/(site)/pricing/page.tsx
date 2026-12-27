import { StructuredData } from "@/components/layout/StructuredData";
import { PricingPage } from "@/components/pages/PricingPage";
import { pageMetadata } from "@/lib/metadata";
import { getSite } from "@/lib/server/site/published";
import { plans } from "@/lib/structured-data";

export const generateMetadata = async () => pageMetadata(await getSite(), "/pricing");

export default async function Page() {
  const site = await getSite();
  return (
    <>
      <StructuredData facts={[() => plans(site)]} />
      <PricingPage />
    </>
  );
}
