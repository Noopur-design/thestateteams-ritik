import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { MouseEvent } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { Link } from "@/components/ui/Link";

type Props = {
  page: number;
  pageCount: number;
  hrefOf: (page: number) => string;
  onLinkClick?: (event: MouseEvent<HTMLAnchorElement>, page: number) => void;
};

/** The first and last page and the ones around the current page, with gaps where pages are left out */
function visiblePages(page: number, pageCount: number) {
  const pages = [...new Set([1, page - 1, page, page + 1, pageCount])].filter((n) => n >= 1 && n <= pageCount).sort((a, b) => a - b);
  return pages.flatMap((n, i) => (i > 0 && n - pages[i - 1] > 1 ? [`gap-${n}`, n] : [n]));
}

export function Pagination({ page, pageCount, hrefOf, onLinkClick }: Props) {
  const linkTo = (target: number) => ({ href: hrefOf(target), onClick: (event: MouseEvent<HTMLAnchorElement>) => onLinkClick?.(event, target) });
  const arrow = (target: number) => (target >= 1 && target <= pageCount ? linkTo(target) : { disabled: true, className: "opacity-50" });

  return (
    <nav className="mt-fluid-2xl flex w-full items-center justify-center gap-fluid-md rounded-lg bg-neutral-500 px-fluid-md py-3" aria-label="Pagination">
      <IconButton icon={ChevronLeft} label="Previous page" {...arrow(page - 1)} />
      <ol className="m-0 flex list-none items-center gap-[25px] p-0 px-2.5">
        {visiblePages(page, pageCount).map((item) =>
          typeof item === "string" ? (
            <li key={item} className="text-lg text-forest-500" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              {item === page ? (
                <span className={number} aria-current="page">
                  <span className={clsx(underline, "after:scale-x-100")}>{item}</span>
                </span>
              ) : (
                <Link className={clsx("group", number)} {...linkTo(item)}>
                  <span className={clsx(underline, underlineOnHover)}>{item}</span>
                </Link>
              )}
            </li>
          ),
        )}
      </ol>
      <IconButton icon={ChevronRight} label="Next page" {...arrow(page + 1)} />
    </nav>
  );
}

const number = "text-lg inline-flex w-[17px] flex-col items-center pt-[5px] pb-1 text-forest-500";
const underline =
  "relative inline-block w-full text-center after:pointer-events-none after:absolute after:right-0 after:bottom-0 after:left-0 after:h-px after:origin-center after:bg-forest-500 after:content-['']";
const underlineOnHover =
  "after:scale-x-0 after:transform-gpu motion-safe:after:transition-transform motion-safe:after:duration-(--transition-duration) motion-safe:after:ease-bounce motion-safe:group-focus-visible:after:scale-x-100 motion-reduce:after:transition-none motion-safe:pointer-fine:group-hover:after:scale-x-100";
