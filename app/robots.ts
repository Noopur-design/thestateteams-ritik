import type { MetadataRoute } from "next";
import { site as company } from "@/content/site";
import { getSite } from "@/lib/server/site/published";

/** Search engines may always look: while the site may not be found, every page tells them not to show it, and they have to read it to know. The admin panel always does. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { isSearchable } = await getSite();
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: isSearchable && company.url ? `${company.url}/sitemap.xml` : undefined };
}
