import { FaqPage } from "@/components/pages/FaqPage";
import { pageMetadata } from "@/lib/metadata";
import { getSite } from "@/lib/server/site/published";

export const generateMetadata = async () => pageMetadata(await getSite(), "/faq");

export default FaqPage;
