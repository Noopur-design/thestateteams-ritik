import type { Metadata } from "next";
import { site } from "@/content/site";

const TITLE_LIMIT = 60;

/** Adds the site name to a title, unless it is already there or makes the title too long for search results */
const withSiteName = (title: string) => {
  const full = `${title} | ${site.name}`;
  return title.includes(site.name) || full.length > TITLE_LIMIT ? title : full;
};

/** Title and description of a page, for the browser tab and for link previews */
export const pageMetadata = (name: string, description: string): Metadata => {
  const title = withSiteName(name);
  return {
    title,
    description,
    openGraph: { title, description, siteName: site.name, type: "website", images: site.url ? site.sharePicture : undefined },
  };
};
