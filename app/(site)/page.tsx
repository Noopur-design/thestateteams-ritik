import { StructuredData } from "@/components/layout/StructuredData";
import { HomePage } from "@/components/pages/HomePage";
import { pageMetadata } from "@/lib/metadata";
import { getSite } from "@/lib/server/site/published";
import { website } from "@/lib/structured-data";

export const generateMetadata = async () => pageMetadata(await getSite(), "/");

export default async function Page() {
  const site = await getSite();
  return (
    <>
      <StructuredData facts={[() => website(site)]} />
      <HomePage />
    </>
  );
}
