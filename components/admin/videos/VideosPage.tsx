"use client";

import { MapPinOff, Newspaper, Replace, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { showInPreview, WithPreview } from "@/components/admin/SitePreview";
import { Btn, BtnLink, Empty, IconBtn, Page, Panel, SearchInput, Tabs, Tag } from "@/components/admin/ui";
import { placesOf, videoAt } from "@/lib/cms/places";
import { pages, type PageId } from "@/lib/cms/texts";
import { isMatch, isVideo } from "./media";
import { blocksOf, type Block } from "./page-places";
import { PlaceRow } from "./PlaceRow";
import { ReelPanel } from "./ReelPanel";
import { ReplaceSheet } from "./ReplaceSheet";
import { RowPanel } from "./RowPanel";
import { CardThumb } from "./Thumb";
import { useLibrary } from "./useLibrary";
import { UsesList } from "./UsesList";

const nameOf = (page: PageId) => pages.find(({ id }) => id === page)!.name;

/** Every place on the website that shows a video, page by page */
export function VideosPage() {
  const [isReplacing, setReplacing] = useState(false);
  const { me } = useAdmin();
  return (
    <Page
      title="Website videos"
      text="Every video on the site and where it stands. Change it, remove it, or add more to any page."
      actions={
        <Btn icon={Replace} tone="outline" disabled={me.role === "viewer"} onClick={() => setReplacing(true)}>
          Replace everywhere
        </Btn>
      }
    >
      <Suspense>
        <Places />
      </Suspense>
      <ReplaceSheet isOpen={isReplacing} onClose={() => setReplacing(false)} />
    </Page>
  );
}

/** What is open is in the address, so that other screens can lead to one place: ?page=home&place=home.process */
function Places() {
  const { site } = useAdmin();
  const params = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const place = params.get("place") ?? "";
  const page = pages.find(({ id }) => id === params.get("page"))?.id ?? "home";
  const { services } = site;
  const slug =
    services.find((service) => place === `service.${service.slug}` || (place.startsWith("service.") && place.endsWith(`.${service.slug}`)))?.slug ??
    services[0]?.slug ??
    "";
  const waiting = site.media.find((item) => item.id === params.get("put") && isVideo(item));

  const go = (next: { page?: PageId; place?: string; put?: string }) => {
    const all = { page, put: waiting?.id, ...next };
    router.replace(`/admin/videos?${new URLSearchParams(Object.entries(all).filter((entry): entry is [string, string] => !!entry[1]))}`, { scroll: false });
  };

  // A link from another screen leads to one place
  useEffect(() => {
    if (place) document.getElementById(`place-${place}`)?.scrollIntoView({ block: "center" });
  }, [place, page]);

  const isServicePage = page === "service";
  const blocks = blocksOf(site, page, slug);
  const path = isServicePage ? `/services/${slug}` : pages.find(({ id }) => id === page)!.path;
  return (
    <>
      {waiting && (
        <div className="sticky top-18 z-10 max-sm:top-28 flex items-center gap-3.5 rounded-[20px] bg-ink-500 p-3 pr-4 text-white">
          <CardThumb item={waiting} className="w-10" />
          <p className="min-w-0 grow text-[0.9375rem] leading-snug [overflow-wrap:anywhere] text-pretty">
            Choose a place for <span className="font-semibold">{waiting.title}</span>.
          </p>
          <IconBtn icon={X} label="Stop choosing a place" onClick={() => go({ put: "" })} />
        </div>
      )}
      <Panel>
        <div className="grid gap-3">
          <SearchInput label="Find a place or a video on any page" value={query} onChange={setQuery} />
          {!query.trim() && (
            <>
              <Tabs
                label="Page"
                items={pages.map(({ id, name }) => ({ value: id, label: name }))}
                value={page}
                onChange={(next: PageId) => go({ page: next, place: "" })}
              />
              {isServicePage && (
                <div className="border-t border-ink-500/10 pt-3">
                  <Tabs
                    label="Service"
                    items={services.map(({ slug: value, name }) => ({ value, label: name }))}
                    value={slug}
                    onChange={(next) => go({ page: "service", place: `service.${next}` })}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </Panel>
      {query.trim() ? (
        <Found query={query} put={waiting?.id} />
      ) : (
        <WithPreview key={path} path={path}>
          {blocks.length ? (
            blocks.map((block) => <BlockPanel key={block.id} block={block} page={page} put={waiting?.id} marked={place === `service.${slug}` ? "" : place} />)
          ) : page === "blog" ? (
            <Empty
              icon={Newspaper}
              title="Every article has its own clip"
              text="You choose it where you write the article."
              action={
                <BtnLink href="/admin/blog" tone="outline">
                  Go to Blog
                </BtnLink>
              }
            />
          ) : (
            <Empty icon={MapPinOff} title="There are no videos on this page" />
          )}
        </WithPreview>
      )}
    </>
  );
}

/** One part of a page with its videos */
function BlockPanel({ block, page, put, marked }: { block: Block; page: PageId; put?: string; marked: string }) {
  const { site, me, change } = useAdmin();
  const { id, title, text, kind, places, section, words, isElsewhere } = block;
  const isHidden = !!section && site.hidden.includes(section);
  const latest = useRef(words);
  useEffect(() => void (latest.current = words), [words]);
  /** Scrolls the preview to this part, once more after a change has arrived there */
  const look = () => {
    if (words) showInPreview(words);
    window.setTimeout(() => latest.current && showInPreview(latest.current), 900);
  };
  return (
    <div id={kind === "places" ? undefined : `place-${kind}`} className="min-w-0 scroll-mt-24" onFocus={look}>
      <Panel
        title={title}
        text={text}
        actions={
          isHidden && (
            <>
              <span className="self-center">
                <Tag tone="warn">Hidden on the page</Tag>
              </span>
              {me.role !== "viewer" && (
                <Btn size="sm" onClick={() => change("hidden", (now) => now.filter((entry) => entry !== section), `Showed the section ${title}`)}>
                  Show it
                </Btn>
              )}
            </>
          )
        }
      >
        {kind === "reel" && <ReelPanel put={put} onLook={look} />}
        {kind === "row" && <RowPanel page={page} pageName={page === "service" ? "the service pages" : nameOf(page)} put={put} onLook={look} />}
        {kind === "places" &&
          (places.length ? (
            <ul className="grid list-none gap-2 p-0">
              {places.map((place) => (
                <PlaceRow
                  key={place.id}
                  place={place}
                  where={isElsewhere ? nameOf(place.page) : undefined}
                  put={put}
                  isMarked={marked === place.id}
                  onLook={look}
                />
              ))}
            </ul>
          ) : (
            <p className="text-[0.9375rem] text-ink-300">{id === "styles" ? "There are no editing styles at the moment." : "Nothing here at the moment."}</p>
          ))}
      </Panel>
    </div>
  );
}

/** The places of all pages that fit a search, by their name or by the video in them */
function Found({ query, put }: { query: string; put?: string }) {
  const { site } = useAdmin();
  const { media, usesOf } = useLibrary();
  const places = placesOf(site).filter(({ id, page, section, label }) => {
    const video = media.find((item) => item.id === videoAt(site.places, id));
    return isMatch(query, nameOf(page), section, label, video?.title, ...(video?.tags ?? []));
  });
  const ids = new Set(placesOf(site).map(({ id }) => id));
  /** In the moving row, the extra rows and the portfolio */
  const others = media.flatMap((item) =>
    usesOf(item.id)
      .filter((use) => !ids.has(use.id) && isMatch(query, nameOf(use.page), use.section, use.label, item.title, ...item.tags))
      .map((use) => ({ ...use, id: `${use.id}-${item.id}`, label: `${item.title}, ${use.label.charAt(0).toLowerCase()}${use.label.slice(1)}` })),
  );
  if (!places.length && !others.length)
    return (
      <Empty
        icon={MapPinOff}
        title="No place fits this search"
        text="Search for the name of a page, a service or a video. A video that is not on any page is only in your uploads."
        action={
          <BtnLink href="/admin/uploads" tone="outline">
            Go to Uploads
          </BtnLink>
        }
      />
    );
  return (
    <>
      {places.length > 0 && (
        <Panel title="Places with one video">
          <ul className="grid list-none gap-2 p-0">
            {places.map((place) => (
              <PlaceRow key={place.id} place={place} where={`${nameOf(place.page)}, ${place.section}`} put={put} />
            ))}
          </ul>
        </Panel>
      )}
      {others.length > 0 && (
        <Panel title="In rows and in the portfolio" text="Each one leads to its list.">
          <UsesList uses={others} />
        </Panel>
      )}
    </>
  );
}
