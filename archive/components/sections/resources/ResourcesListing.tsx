"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Button } from "@/components/ui/Button";
import { listingDataUrl, listingHref, parseListingPath, type ArticleListing, type ListingView } from "@/lib/article-listing";
import { prefersReducedMotion } from "@/lib/device";
import { inPlaceChange } from "@/lib/page-change";
import { smoothScroll } from "@/lib/smooth-scroll";
import { ArticleCard } from "./ArticleCard";
import { Pagination } from "./Pagination";

type Props = {
  initial: ArticleListing;
  filters: { slug: string; title: string }[];
  /** Swap the cards without leaving the page when a filter or page number is clicked */
  inPlace?: boolean;
};

/** The filter buttons, article cards and page numbers */
export function ResourcesListing({ initial, filters, inPlace }: Props) {
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const cache = useRef(new Map([[listingHref(initial), initial]]));
  const shownPath = useRef<string>(null);
  const [listing, setListing] = useState(initial);

  const view: ListingView = (inPlace && parseListingPath(pathname)) || initial;

  // The address decides what is shown, so the browser's back and forward buttons work too
  useLayoutEffect(() => {
    const isNewPage = shownPath.current === null || shownPath.current === pathname;
    shownPath.current = pathname;
    if (!isNewPage && inPlace && parseListingPath(pathname)) inPlaceChange.path = pathname;
  }, [inPlace, pathname]);

  useEffect(() => {
    const target = inPlace && parseListingPath(pathname);
    if (!target) return;
    const abort = new AbortController();
    const show = (next: ArticleListing) => {
      cache.current.set(listingHref(target), next);
      setListing(next);
    };
    const saved = cache.current.get(listingHref(target));
    if (saved) show(saved);
    else {
      fetch(listingDataUrl(target), { signal: abort.signal })
        .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`${response.status}`))))
        .then(show)
        .catch(() => !abort.signal.aborted && window.location.assign(pathname));
    }
    return () => abort.abort();
  }, [inPlace, pathname]);

  // New cards grow into place one after another
  const lastListing = useRef(listing);
  useLayoutEffect(() => {
    const box = results.current;
    if (!box || lastListing.current === listing) return;
    lastListing.current = listing;
    document.title = listing.title;
    const settle = () => {
      box.classList.remove("is-entering", "is-enter-play");
      box.classList.add("is-enter-settled");
      box.style.minHeight = "";
      smoothScroll.resize();
    };
    smoothScroll.resize();
    if (prefersReducedMotion()) return settle();

    box.classList.remove("is-enter-settled", "is-enter-play");
    box.classList.add("is-entering");
    box.getBoundingClientRect(); // applies the starting point before the animation begins
    box.classList.add("is-enter-play");
    const card = box.querySelector("li:last-child .c-article-card");
    const last = card?.querySelector(".c-article-card_media") ?? card;
    const onEnd = (event: TransitionEvent) => {
      if (event.target !== last || event.propertyName !== "transform") return;
      box.removeEventListener("transitionend", onEnd);
      settle();
    };
    box.addEventListener("transitionend", onEnd);
    return () => box.removeEventListener("transitionend", onEnd);
  }, [listing]);

  const goTo = useCallback((event: MouseEvent, target: ListingView) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (root.current) smoothScroll.scrollToElement(root.current);
    const href = listingHref(target);
    if (href === window.location.pathname) return;
    // Keeps the page from jumping while the old cards are replaced
    if (results.current) results.current.style.minHeight = `${results.current.offsetHeight}px`;
    window.history.pushState(null, "", href);
  }, []);

  const all = [{ slug: null, title: "All" }, ...filters];

  return (
    <div ref={root} className="c-resources-listing">
      <nav className="mt-fluid-2xl mb-fluid-xl flex flex-wrap items-start gap-2.5" aria-label="Article categories">
        {all.map(({ slug, title }, index) => (
          <span
            key={title}
            className="enter-pop inline-block motion-safe:delay-[calc(var(--stagger-index)*40ms)]"
            style={{ "--stagger-index": index } as CSSProperties}
          >
            <Button
              href={listingHref({ category: slug, page: 1 })}
              onClick={(event: MouseEvent) => inPlace && goTo(event, { category: slug, page: 1 })}
              variant="grey"
              aria-current={view.category === slug ? "page" : undefined}
              className="aria-[current=page]:pointer-events-none aria-[current=page]:text-white aria-[current=page]:before:bg-forest-500 aria-[current=page]:after:bg-forest-500 aria-[current=page]:hover:before:bg-forest-500 aria-[current=page]:hover:after:bg-forest-500"
            >
              {title}
            </Button>
          </span>
        ))}
      </nav>
      <div ref={results} data-resources-results="">
        <ul className="m-0 grid list-none grid-cols-1 gap-gutter p-0 sm:grid-cols-2 lg:grid-cols-3">
          {listing.cards.map((article, index) => (
            <li key={article.slug} style={{ "--enter-delay": `${(0.2 + (index % 3) * 0.1).toFixed(1)}s` } as CSSProperties}>
              <div className="enter-fade-up h-full">
                <ArticleCard article={article} isAnimated />
              </div>
            </li>
          ))}
        </ul>
        {listing.pageCount > 1 && (
          <Pagination
            page={listing.page}
            pageCount={listing.pageCount}
            hrefOf={(page) => listingHref({ category: listing.category, page })}
            onLinkClick={inPlace ? (event, page) => goTo(event, { category: listing.category, page }) : undefined}
          />
        )}
      </div>
    </div>
  );
}
