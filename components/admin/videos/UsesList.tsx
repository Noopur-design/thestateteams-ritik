"use client";

import clsx from "clsx";
import { ChevronRight } from "lucide-react";
import NextLink from "next/link";
import { pages } from "@/lib/cms/texts";
import type { Use } from "@/lib/cms/uses";

const pageName = (page: Use["page"]) => pages.find(({ id }) => id === page)?.name ?? "";

type Props = {
  uses: Use[];
  /** Without links, where leaving would lose what was chosen */
  isPlain?: boolean;
  /** The link may lead to a part of the same screen, so a window has to close */
  onFollow?: () => void;
};

/** The places of a video, page by page. Each leads to where it can be changed. */
export const UsesList = ({ uses, isPlain, onFollow }: Props) => (
  <div className="grid gap-3">
    {[...new Set(uses.map(({ page }) => page))].map((page) => (
      <div key={page}>
        <h3 className="mb-1 text-[0.8125rem] font-medium text-ink-300">{pageName(page)}</h3>
        <ul className={clsx("list-none p-0", isPlain ? "rounded-[12px] bg-neutral-300 px-3.5 py-1.5" : "grid gap-1")}>
          {uses
            .filter((use) => use.page === page)
            .map((use) => (
              <li key={use.id}>
                {isPlain ? (
                  <div className="py-1.5 text-[0.875rem] leading-snug">
                    <Spot {...use} />
                  </div>
                ) : (
                  <NextLink
                    href={use.href}
                    onClick={onFollow}
                    className="flex min-h-11 items-center gap-3 rounded-[12px] bg-neutral-300 px-3.5 py-2 text-[0.875rem] leading-snug transition-colors hover:bg-neutral-500"
                  >
                    <span className="min-w-0 grow">
                      <Spot {...use} />
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-ink-300" aria-hidden="true" />
                  </NextLink>
                )}
              </li>
            ))}
        </ul>
      </div>
    ))}
  </div>
);

const Spot = ({ label, section, page, isFollowing }: Use) => (
  <>
    <span className="font-medium">{label}</span>
    {section !== pageName(page) && (
      <span className="block text-[0.8125rem] text-ink-300">
        {section}
        {isFollowing && ", follows the main clip"}
      </span>
    )}
  </>
);
