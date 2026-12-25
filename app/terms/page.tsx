import { LegalPage } from "@/components/sections/LegalPage";
import { terms } from "@/lib/legal";
import { pageMetadata, withSiteName } from "@/lib/metadata";

export const metadata = pageMetadata(withSiteName(terms.title), terms.description);

export default function TermsPage() {
  return <LegalPage page={terms} />;
}
