import { pages, type PageId } from "@/lib/cms/texts";
import type { SiteDoc } from "@/lib/cms/types";

export const pageName = (id: PageId) => pages.find((page) => page.id === id)!.name;

/** The name of the page at an address, e.g. "Pricing", or that of its service */
export const pathName = ({ services }: Pick<SiteDoc, "services">, path: string) =>
  services.find(({ slug }) => path === `/services/${slug}`)?.name ?? pages.find((page) => page.path === path)?.name ?? path;

/** Where the video at a place is chosen, see lib/cms/places.ts */
export const videoLink = (page: PageId, place = "") => `/admin/videos?page=${page}${place && `&place=${place}`}`;
