import { LegalPage } from "@/components/sections/LegalPage";
import { dpa } from "@/lib/legal";
import { pageMetadata, withSiteName } from "@/lib/metadata";

export const metadata = pageMetadata(withSiteName(dpa.title), dpa.description);

export default function DpaPage() {
  return <LegalPage page={dpa} />;
}
