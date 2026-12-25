import type { Metadata } from "next";

/** Title and description of a page, for the browser tab and for link previews */
export const pageMetadata = (title: string, description?: string): Metadata => ({
  title,
  description,
  openGraph: { title, description, siteName: "Slate", type: "website" },
});

const TITLE_LIMIT = 60;

/** Adds the site name to a title, unless that makes it too long for search results */
export const withSiteName = (title: string) => {
  const full = `${title} | Slate`;
  return full.length <= TITLE_LIMIT ? full : title;
};
