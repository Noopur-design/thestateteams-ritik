import { StructuredData } from "@/components/layout/StructuredData";
import { PricingPage } from "@/components/pages/PricingPage";
import { pageMetadata } from "@/lib/metadata";
import { plans } from "@/lib/structured-data";

export const metadata = pageMetadata("/pricing");

export default function Page() {
  return (
    <>
      <StructuredData facts={[plans]} />
      <PricingPage />
    </>
  );
}
