import type { MetadataRoute } from "next";
import { privacy, refunds, terms } from "@/content/legal";
import { site as company } from "@/content/site";
import { shownPosts } from "@/lib/cms/posts";
import { getSite } from "@/lib/server/site/published";

/** The list of pages for search engines. Empty while the site may not be found, or has no address yet. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = await getSite();
  const { isSearchable, services } = site;
  if (!isSearchable || !company.url) return [];
  const pages = [
    "/",
    "/services",
    ...services.filter(({ isHidden }) => !isHidden).map(({ slug }) => `/services/${slug}`),
    "/portfolio",
    "/how-it-works",
    "/pricing",
    "/about",
    "/blog",
    ...shownPosts(site).map(({ slug }) => `/blog/${slug}`),
    "/faq",
    "/get-in-touch",
    ...(privacy.isDraft ? [] : ["/privacy"]),
    ...(terms.isDraft ? [] : ["/terms"]),
    ...(refunds.isDraft ? [] : ["/refund-policy"]),
  ];
  return pages.map((path) => ({ url: new URL(path, company.url).href }));
}
