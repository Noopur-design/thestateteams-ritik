import type { Metadata } from "next";
import { seo } from "@/content/seo";
import { site } from "@/content/site";
import { titleOf } from "./cms/texts";

/** Address, title and description of a page, for search results, the browser tab and link previews, such as those in WhatsApp. They come from content/seo.ts. */
export const pageMetadata = (path: string, { title: name, description } = seo[path]): Metadata => {
  const title = titleOf(name, site.name);
  return {
    title,
    description,
    // Needs the address of the site
    alternates: site.url ? { canonical: path } : undefined,
    openGraph: {
      title,
      description,
      url: site.url ? path : undefined,
      siteName: site.name,
      type: "website",
      locale: "en_IN",
      images: site.url ? site.sharePicture : undefined,
    },
    twitter: { card: "summary_large_image" },
  };
};
