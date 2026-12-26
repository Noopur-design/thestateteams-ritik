"use client";

import clsx from "clsx";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons/arrows";
import { Badge } from "@/components/ui/Badge";
import { Link } from "@/components/ui/Link";
import { prefersReducedMotion } from "@/lib/device";
import { useNavigate } from "./PageTransitions";

type Neighbour = { href: string; label: string; icon?: ReactNode; badge?: string };

/** The tabs at the left and right edge of the screen that open the previous and next page */
export function AdjacentNav({
  prev,
  next,
  hasBadges,
}: {
  prev: Neighbour;
  next: Neighbour;
  /** Keeps the space below every label free for a badge */ hasBadges?: boolean;
}) {
  const pathname = usePathname();

  // Out of the way while anything marked with data-adjacent-hide-when is on screen
  useEffect(() => {
    const root = document.documentElement;
    const query = matchMedia("(min-width: 48rem)");
    const visible = new Set<Element>();
    const update = () => root.classList.toggle("is-adjacent-rail-hidden", query.matches && !prefersReducedMotion() && visible.size > 0);
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      }
      update();
    });
    for (const element of document.querySelectorAll("[data-adjacent-hide-when]")) observer.observe(element);
    query.addEventListener("change", update);
    return () => {
      observer.disconnect();
      query.removeEventListener("change", update);
      root.classList.remove("is-adjacent-rail-hidden");
    };
  }, [pathname]);

  return (
    <>
      <Tab direction="prev" hasBadges={hasBadges} {...prev} />
      <Tab direction="next" hasBadges={hasBadges} {...next} />
    </>
  );
}

const motion = "motion-safe:duration-(--transition-duration-fast) motion-safe:ease-(--ease)";

function Tab({ direction, href, label, icon, badge, hasBadges }: Neighbour & { direction: "prev" | "next"; hasBadges?: boolean }) {
  const link = useRef<HTMLAnchorElement>(null);
  const navigate = useNavigate();
  const isPrev = direction === "prev";
  const Chevron = isPrev ? ChevronLeftIcon : ChevronRightIcon;

  const onClick = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    navigate(href, link.current);
  };

  // Tucked away at the edge until the pointer comes near
  const sheet = clsx(
    "h-[calc(100svh-var(--spacing-safe-header)-var(--spacing-fluid-4xl))] max-h-[700px] w-19 transform-gpu bg-white motion-safe:transition-transform md:[@media(hover:hover)]:group-hover:translate-x-0",
    motion,
    isPrev ? "translate-x-[calc(-100%+--spacing(10.5))] rounded-r-[20px]" : "translate-x-[calc(100%---spacing(10.5))] rounded-l-[20px]",
  );
  const reveal = clsx(
    "origin-center opacity-0 motion-safe:transition-[opacity,translate] md:[@media(hover:hover)]:group-hover:translate-x-0 md:[@media(hover:hover)]:group-hover:opacity-100",
    motion,
    isPrev ? "-translate-x-3" : "translate-x-3",
  );

  return (
    <div
      className={clsx("group pointer-events-none fixed top-0 z-10 hidden h-svh w-19 md:block", isPrev ? "left-0" : "right-0")}
      data-adjacent-rail={direction}
    >
      <div className="relative flex h-full w-full items-center">
        <div className={clsx("pointer-events-none absolute top-1/2 left-0 z-0 -translate-y-1/2", sheet)} data-adjacent-sheet={direction} aria-hidden="true" />
        <Link
          ref={link}
          href={href}
          onClick={onClick}
          className={clsx("pointer-events-auto relative z-1 flex flex-col items-center gap-fluid-md p-2 pb-fluid-sm", sheet)}
          aria-label={`${isPrev ? "Previous" : "Next"}: ${label}`}
          data-adjacent={direction}
        >
          <span
            className={clsx(
              "pointer-events-none absolute top-1/2 z-2 -translate-y-1/2",
              isPrev ? "right-[calc(--spacing(10.5)/2)] translate-x-1/2" : "left-[calc(--spacing(10.5)/2)] -translate-x-1/2",
            )}
            aria-hidden="true"
          >
            <Chevron
              data-adjacent-chevron=""
              className={clsx(
                "origin-center translate-x-0 scale-100 motion-safe:transition-transform motion-safe:duration-(--transition-duration-fast) motion-safe:ease-(--ease-bounce) md:[@media(hover:hover)]:group-hover:scale-0",
                isPrev ? "md:[@media(hover:hover)]:group-hover:-translate-x-[10px]" : "md:[@media(hover:hover)]:group-hover:translate-x-[10px]",
              )}
            />
          </span>
          {icon && (
            <span
              className={clsx(
                "relative isolate flex size-15 shrink-0 origin-center items-center justify-center before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:origin-center before:scale-0 before:transform-gpu before:rounded-md before:bg-grey-200 before:content-[''] motion-safe:before:transition-transform motion-safe:before:duration-(--transition-duration-fast) motion-safe:before:ease-(--ease) md:[@media(hover:hover)]:group-hover:before:scale-100",
                "[&>svg]:relative [&>svg]:z-2 [&>svg]:size-[1.4875rem] [&>svg]:text-forest-500 [&>svg]:opacity-0 motion-safe:[&>svg]:transition-opacity motion-safe:[&>svg]:duration-(--transition-duration-fast) motion-safe:[&>svg]:ease-(--ease) md:[@media(hover:hover)]:group-hover:[&>svg]:opacity-100",
              )}
              data-adjacent-chrome=""
              aria-hidden="true"
            >
              {icon}
            </span>
          )}
          <span className={clsx("flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden", hasBadges && "pb-15")}>
            <span className={clsx("flex h-full max-h-full min-h-0 w-full items-center justify-center overflow-hidden", reveal)} data-adjacent-chrome="">
              <span
                className={clsx(
                  "text-lg max-h-full overflow-hidden text-ellipsis whitespace-nowrap text-forest-500 [writing-mode:vertical-rl]",
                  isPrev && "rotate-180",
                )}
              >
                {label}
              </span>
            </span>
          </span>
          {badge && (
            <span className="absolute bottom-fluid-sm left-1/2 -translate-x-1/2">
              <span className={clsx("flex", reveal)} data-adjacent-chrome="">
                <span className="text-center whitespace-nowrap [writing-mode:vertical-rl]">
                  <Badge className="text-sm pr-[1px]! pl-[3px]!">{badge}</Badge>
                </span>
              </span>
            </span>
          )}
        </Link>
      </div>
    </div>
  );
}
