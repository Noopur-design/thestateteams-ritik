import { LegalPage, legalMetadata } from "@/components/sections/LegalPage";
import { privacy } from "@/content/legal";

export const generateMetadata = () => legalMetadata("/privacy", privacy);

export default function PrivacyPage() {
  return <LegalPage page={privacy} />;
}
