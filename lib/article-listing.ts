import type { ArticleCardData } from "./types";

/** One page of the articles list */
export type ArticleListing = {
  category: string | null;
  page: number;
  pageCount: number;
  /** For the browser tab */
  title: string;
  cards: ArticleCardData[];
};

export type ListingView = Pick<ArticleListing, "category" | "page">;

/** /resources, /resources/page/2, /resources/category/tips, /resources/category/tips/page/2 */
export const listingHref = ({ category, page }: ListingView) => `/resources${category ? `/category/${category}` : ""}${page > 1 ? `/page/${page}` : ""}`;

/** The opposite of listingHref. Null for any other page. */
export function parseListingPath(path: string): ListingView | null {
  const match = path.match(/^\/resources(?:\/category\/([^/]+))?(?:\/page\/(\d+))?\/?$/);
  return match && { category: match[1] ?? null, page: Number(match[2] ?? 1) };
}

/** Where the filter buttons fetch another page of the list. Answered by app/resources/cards. */
export const listingDataUrl = ({ category, page }: ListingView) => `/resources/cards/${category ?? "all"}/${page}`;
