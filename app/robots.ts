import type { MetadataRoute } from "next";
import { isListed, site } from "@/content/site";

/** Search engines may always look: until `isSearchable` is on, every page tells them not to show it, and they have to read it to know. The admin panel always does. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: isListed ? `${site.url}/sitemap.xml` : undefined };
}
