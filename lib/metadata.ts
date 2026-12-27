import type { Metadata } from "next";
import { site as company } from "@/content/site";
import { titleOf } from "./cms/texts";
import type { SiteDoc } from "./cms/types";

type Entry = { title: string; description: string };

/** Address, title and description of a page, for search results, the browser tab and link previews, such as those in WhatsApp */
export const pageMetadata = ({ name, seo, isSearchable }: SiteDoc, path: string, entry: Entry = seo[path], mayBeFound = true): Metadata => {
  const title = titleOf(entry.title, name);
  const { description } = entry;
  return {
    title,
    description,
    robots: { index: isSearchable && mayBeFound, follow: isSearchable },
    // Needs the address of the site
    alternates: company.url ? { canonical: path } : undefined,
    openGraph: {
      title,
      description,
      url: company.url ? path : undefined,
      siteName: name,
      type: "website",
      locale: "en_IN",
      images: company.url ? company.sharePicture : undefined,
    },
    twitter: { card: "summary_large_image" },
  };
};
