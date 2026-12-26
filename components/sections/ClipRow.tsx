"use client";

import { useIsShown, useSite, useVideo } from "@/components/cms/SiteProvider";
import { ClipCard } from "@/components/ui/ClipCard";
import { SectionTitle } from "@/components/ui/SectionTitle";
import type { PageId } from "@/lib/cms/texts";

/** An extra row of clips for a page. It appears once the admin panel has put clips in it. */
export function ClipRow({ page }: { page: PageId }) {
  const row = useSite().rows[page];
  const video = useVideo();
  const isShown = useIsShown();
  const clips = row?.mediaIds.flatMap((id) => video(id) ?? []) ?? [];
  if (!clips.length || !isShown(`${page}.row`)) return null;
  return (
    <section className="container-sm my-section">
      {row.title && <SectionTitle>{row.title}</SectionTitle>}
      <ul className="grid list-none grid-cols-2 gap-gutter p-0 max-sm:gap-3 sm:grid-cols-4">
        {clips.map((clip, i) => (
          <li key={i}>
            <ClipCard video={clip} />
          </li>
        ))}
      </ul>
    </section>
  );
}
