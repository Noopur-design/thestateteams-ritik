import { BlogPage } from "@/components/pages/BlogPage";
import { pageMetadata } from "@/lib/metadata";
import { getSite } from "@/lib/server/site/published";

export const generateMetadata = async () => pageMetadata(await getSite(), "/blog");

export default BlogPage;
