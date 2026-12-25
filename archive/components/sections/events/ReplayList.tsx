"use client";

import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import type { LinkProps } from "@/components/ui/Link";
import { Media } from "@/components/ui/Media";
import { smoothScroll } from "@/lib/smooth-scroll";
import type { ImageData } from "@/lib/types";

export type Replay = { title: string; image: ImageData; link?: { label: string } & LinkProps };

const PER_PAGE = 6;

/** Recordings of past webinars, six at a time */
export function ReplayList({ replays }: { replays: Replay[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(replays.length / PER_PAGE);

  const goTo = (next: number) => {
    setPage(next);
    if (root.current) smoothScroll.scrollToElement(root.current);
  };

  return (
    <div ref={root}>
      <h2 className="heading-lg mb-fluid-xl text-center text-forest-500">Replays</h2>
      <div className="grid grid-cols-1 gap-gutter md:grid-cols-2">
        {replays.map((replay, i) => (
          <ReplayCard key={replay.title} {...replay} isShown={Math.floor(i / PER_PAGE) + 1 === page} />
        ))}
      </div>
      {pageCount > 1 && (
        <nav
          className="mt-fluid-xl flex w-full items-center justify-center gap-fluid-md rounded-lg bg-neutral-500 px-fluid-md py-3"
          aria-label="Replay pagination"
        >
          <PageButton icon={ChevronLeft} label="Previous page" disabled={page === 1} onClick={() => goTo(page - 1)} />
          <ol className="m-0 flex list-none items-center gap-[25px] p-0 px-2.5">
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((number) => (
              <li key={number}>
                <PageNumber number={number} isCurrent={number === page} onClick={() => goTo(number)} />
              </li>
            ))}
          </ol>
          <PageButton icon={ChevronRight} label="Next page" disabled={page === pageCount} onClick={() => goTo(page + 1)} />
        </nav>
      )}
    </div>
  );
}

function ReplayCard({ title, image, link, isShown }: Replay & { isShown: boolean }) {
  return (
    <article
      className={clsx(
        "flex flex-col items-start gap-fluid-sm rounded-lg bg-neutral-300 p-fluid-md max-md:gap-fluid-md max-md:p-unit-md",
        !isShown && "hidden",
      )}
    >
      <div className="aspect-3/2 w-full overflow-hidden rounded-md">
        <Media image={image} sizes="(min-width: 1000px) 45vw, 90vw" className="size-full" />
      </div>
      <Badge variant="outline" className="text-md-medium">
        On-Demand
      </Badge>
      <h3 className="heading-sm max-w-[28ch] text-pretty text-forest-500">{title}</h3>
      {link && <ReplayLink {...link} />}
    </article>
  );
}

const ReplayLink = ({ label, ...props }: NonNullable<Replay["link"]>) => (
  <div className="inline-flex grow items-end">
    <Button {...props}>
      <span>{label}</span>
    </Button>
  </div>
);

const PageButton = ({ disabled, ...props }: { icon: typeof ChevronLeft; label: string; disabled: boolean; onClick: () => void }) => (
  <span className="inline-flex">
    <IconButton {...props} disabled={disabled} className={clsx(disabled && "opacity-50")} />
  </span>
);

function PageNumber({ number, isCurrent, onClick }: { number: number; isCurrent: boolean; onClick: () => void }) {
  const className = "text-lg inline-flex w-[17px] flex-col items-center pt-[5px] pb-1.5 text-forest-500";
  if (isCurrent) {
    return (
      <span className={clsx(className, "border-b border-forest-500")} aria-current="page">
        {number}
      </span>
    );
  }
  return (
    <button type="button" className={clsx(className, "cursor-pointer")} onClick={onClick}>
      {number}
    </button>
  );
}
