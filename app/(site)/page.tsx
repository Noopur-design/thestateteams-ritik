import { StructuredData } from "@/components/layout/StructuredData";
import { HomePage } from "@/components/pages/HomePage";
import { pageMetadata } from "@/lib/metadata";
import { website } from "@/lib/structured-data";

export const metadata = pageMetadata("/");

export default function Page() {
  return (
    <>
      <StructuredData facts={[website]} />
      <HomePage />
    </>
  );
}
