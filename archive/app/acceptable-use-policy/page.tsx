import { LegalPage } from "@/components/sections/LegalPage";
import { acceptableUse } from "@/lib/legal";
import { pageMetadata, withSiteName } from "@/lib/metadata";

export const metadata = pageMetadata(withSiteName(acceptableUse.title), acceptableUse.description);

export default function AcceptableUsePolicyPage() {
  return <LegalPage page={acceptableUse} />;
}
