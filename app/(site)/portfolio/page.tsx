import { PortfolioPage } from "@/components/pages/PortfolioPage";
import { pageMetadata } from "@/lib/metadata";
import { getSite } from "@/lib/server/site/published";

export const generateMetadata = async () => pageMetadata(await getSite(), "/portfolio");

export default PortfolioPage;
