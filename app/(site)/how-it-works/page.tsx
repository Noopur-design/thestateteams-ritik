import { HowItWorksPage } from "@/components/pages/HowItWorksPage";
import { pageMetadata } from "@/lib/metadata";
import { getSite } from "@/lib/server/site/published";

export const generateMetadata = async () => pageMetadata(await getSite(), "/how-it-works");

export default HowItWorksPage;
