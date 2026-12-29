import { placesOf, videoAt } from "./places";
import type { PageId } from "./texts";
import type { SiteDoc, VideoRef } from "./types";

/** A spot on the site where a video from the library shows */
export type Use = {
  id: string;
  page: PageId;
  section: string;
  label: string;
  /** Where it can be changed in the panel */
  href: string;
  /** Shows the video only because it follows another place */
  isFollowing?: boolean;
};

/** Everywhere the videos of the library show, by the id of the video */
export function usesByVideo(site: SiteDoc): Map<string, Use[]> {
  const uses = new Map<string, Use[]>();
  const add = (mediaId: VideoRef, use: Use) => {
    if (mediaId) uses.set(mediaId, [...(uses.get(mediaId) ?? []), use]);
  };
  for (const { id, page, section, label } of placesOf(site))
    add(videoAt(site.places, id), { id, page, section, label, href: `/admin/videos?page=${page}&place=${id}`, isFollowing: !(id in site.places) });
  for (const { id, mediaId, label } of site.reel)
    add(mediaId, { id, page: "home", section: "Moving row at the top", label: `Clip that leads to ${label}`, href: `/admin/videos?page=home&place=reel` });
  for (const [page, row] of Object.entries(site.rows) as [PageId, SiteDoc["rows"][string]][])
    for (const mediaId of new Set(row.mediaIds))
      add(mediaId, {
        id: `row.${page}`,
        page,
        section: "Extra row of clips",
        label: row.title || "Extra row of clips",
        href: `/admin/videos?page=${page}&place=row`,
      });
  for (const { id, mediaId, category } of site.portfolio) {
    const name = site.categories.find((entry) => entry.id === category)?.name ?? "";
    add(mediaId, { id, page: "portfolio", section: "Portfolio", label: `Category ${name}`, href: `/admin/portfolio?category=${category}` });
  }
  for (const { id, mediaId, title } of site.posts)
    add(mediaId, { id, page: "blog", section: "Articles", label: title.trim() || "Article without a title", href: "/admin/blog" });
  return uses;
}

/** The parts of the site that show videos, with another video, or none, wherever one of these was. Nothing keeps a reference to them. */
export function withOther(site: SiteDoc, ids: string[], other: VideoRef): Pick<SiteDoc, "places" | "reel" | "rows" | "portfolio" | "posts"> {
  const isOld = (id: VideoRef) => !!id && ids.includes(id);
  /** Swaps, or drops where there is no other video. Without the same video twice in one list. */
  const swap = (list: string[]) => [...new Set(list.flatMap((id) => (isOld(id) ? (other ?? []) : id)))];
  const inPortfolio = new Set(site.portfolio.filter(({ mediaId }) => !isOld(mediaId)).map(({ mediaId, category }) => `${category}/${mediaId}`));
  return {
    places: Object.fromEntries(Object.entries(site.places).map(([place, id]) => [place, isOld(id) ? other : id])),
    reel: site.reel.flatMap((item) => (!isOld(item.mediaId) ? item : other ? { ...item, mediaId: other } : [])),
    rows: Object.fromEntries(Object.entries(site.rows).map(([page, row]) => [page, { ...row, mediaIds: swap(row.mediaIds) }])),
    posts: site.posts.map((post) => (isOld(post.mediaId) ? { ...post, mediaId: other } : post)),
    portfolio: site.portfolio.flatMap((item) => {
      if (!isOld(item.mediaId)) return item;
      const key = `${item.category}/${other}`;
      if (!other || inPortfolio.has(key)) return [];
      inPortfolio.add(key);
      return { ...item, mediaId: other };
    }),
  };
}
