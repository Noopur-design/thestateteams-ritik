import { LegalPage } from "@/components/sections/LegalPage";
import { selfServeTerms } from "@/lib/legal";
import { pageMetadata, withSiteName } from "@/lib/metadata";

export const metadata = pageMetadata(withSiteName(selfServeTerms.title), selfServeTerms.description);

export default function SelfServeSubscriptionTermsPage() {
  return <LegalPage page={selfServeTerms} />;
}
