import type { MetadataRoute } from "next";
import { privacy, terms } from "@/content/legal";
import { services } from "@/content/services";
import { isListed, site } from "@/content/site";

const pages = [
  "/",
  "/services",
  ...services.map(({ slug }) => `/services/${slug}`),
  "/portfolio",
  "/how-it-works",
  "/pricing",
  "/get-in-touch",
  ...(privacy.isDraft ? [] : ["/privacy"]),
  ...(terms.isDraft ? [] : ["/terms"]),
];

/** The list of pages for search engines. Empty until `isSearchable` in content/site.ts is on. */
export default function sitemap(): MetadataRoute.Sitemap {
  return isListed ? pages.map((path) => ({ url: new URL(path, site.url).href })) : [];
}
