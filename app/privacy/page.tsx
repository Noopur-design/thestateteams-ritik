import { LegalPage } from "@/components/sections/LegalPage";
import { privacy } from "@/lib/legal";
import { pageMetadata, withSiteName } from "@/lib/metadata";

export const metadata = pageMetadata(withSiteName(privacy.title), privacy.description);

export default function PrivacyPage() {
  return <LegalPage page={privacy} />;
}
