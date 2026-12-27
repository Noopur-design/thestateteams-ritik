import type { MetadataRoute } from "next";
import { privacy, terms } from "@/content/legal";
import { site as company } from "@/content/site";
import { getSite } from "@/lib/server/site/published";

/** The list of pages for search engines. Empty while the site may not be found, or has no address yet. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { isSearchable, services } = await getSite();
  if (!isSearchable || !company.url) return [];
  const pages = [
    "/",
    "/services",
    ...services.filter(({ isHidden }) => !isHidden).map(({ slug }) => `/services/${slug}`),
    "/portfolio",
    "/how-it-works",
    "/pricing",
    "/get-in-touch",
    ...(privacy.isDraft ? [] : ["/privacy"]),
    ...(terms.isDraft ? [] : ["/terms"]),
  ];
  return pages.map((path) => ({ url: new URL(path, company.url).href }));
}
