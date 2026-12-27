import { ServicesPage } from "@/components/pages/ServicesPage";
import { pageMetadata } from "@/lib/metadata";
import { getSite } from "@/lib/server/site/published";

export const generateMetadata = async () => pageMetadata(await getSite(), "/services");

export default ServicesPage;
