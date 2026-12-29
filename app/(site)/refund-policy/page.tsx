import { LegalPage, legalMetadata } from "@/components/sections/LegalPage";
import { refunds } from "@/content/legal";

export const generateMetadata = () => legalMetadata("/refund-policy", refunds);

export default function RefundPolicyPage() {
  return <LegalPage page={refunds} />;
}
