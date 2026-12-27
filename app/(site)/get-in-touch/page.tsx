import { ContactPage } from "@/components/pages/ContactPage";
import { pageMetadata } from "@/lib/metadata";
import { getSite } from "@/lib/server/site/published";

export const generateMetadata = async () => pageMetadata(await getSite(), "/get-in-touch");

export default ContactPage;
