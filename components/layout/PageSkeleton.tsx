"use client";

import clsx from "clsx";
import type { CSSProperties, ReactNode } from "react";
import { useIsShown, useSite, useVideoAt } from "@/components/cms/SiteProvider";
import { planColumns } from "@/components/sections/pricing/PricingExplorer";
import { Skeleton, SkeletonLines } from "@/components/ui/Skeleton";

/* The beginning of each page in grey, at the places where its text and clips will be. It lies over the whole screen, so more is never seen. */

const card = "aspect-9/16 rounded-[20px] md:rounded-[28px]";
const Title = ({ widths, className }: { widths: string[]; className?: string }) => (
  <div className={clsx("heading-display", className)}>
    {widths.map((width, i) => (
      <Skeleton key={i} className="my-[0.13em] h-[0.76em] max-w-full rounded-[0.16em] in-[.text-center]:mx-auto" style={{ width }} />
    ))}
  </div>
);
const Text = ({ widths }: { widths: string[] }) => (
  <div className="heading-xs">
    <SkeletonLines widths={widths} className="in-[.text-center]:*:mx-auto" />
  </div>
);
const Buttons = () => (
  <div className="mt-1 flex flex-wrap gap-2.5 in-[.text-center]:justify-center">
    <Skeleton className="h-(--button-size-md) w-44 rounded-full" />
    <Skeleton className="h-(--button-size-md) w-36 rounded-full" />
  </div>
);
const Cards = ({ count }: { count: number }) => (
  <div className="grid grid-cols-2 gap-gutter max-sm:gap-3 sm:grid-cols-4">
    {Array.from({ length: Math.min(count, 8) }, (_, i) => (
      <Skeleton key={i} className={card} />
    ))}
  </div>
);

/** See PageTop.tsx */
function Top({ hasVideo, isShort, children }: { hasVideo: boolean; /** The title has one line, except on phones */ isShort?: boolean; children?: ReactNode }) {
  return (
    <>
      <div className="container-sm pt-safe-header">
        <div className={clsx("grid grid-cols-1 items-center gap-x-fluid-2xl gap-y-fluid-lg", hasVideo && "sm:grid-cols-[minmax(0,1fr)_auto]")}>
          <div className="flex flex-col items-stretch gap-fluid-sm">
            <Title widths={["8.5em", "7em"]} className={isShort ? "sm:[&>:last-child]:hidden" : undefined} />
            <Text widths={["32em", "24em"]} />
            <Buttons />
          </div>
          {hasVideo && (
            <Skeleton className={clsx(card, "w-[min(34vw,(100svh-10rem)*0.5625)] max-sm:mx-auto max-sm:w-[68vw] md:w-[min(26vw,(100svh-10rem)*0.5625)]")} />
          )}
        </div>
      </div>
      {children && <div className="container-sm mt-fluid-xl">{children}</div>}
    </>
  );
}

/** See Hero.tsx. The clips stand in the arc that they have in the end. */
function Home() {
  const { reel } = useSite();
  const hasReel = useIsShown()("home.reel");
  const count = hasReel ? reel.length : 0;
  return (
    <div className="overflow-x-clip pt-safe-header">
      <div className="container-sm flex flex-col items-stretch gap-fluid-sm text-center">
        <Title widths={["9em", "7em"]} className="max-sm:text-[min(9.7vw,3.25rem)]" />
        <Text widths={["34em", "26em"]} />
        <Buttons />
      </div>
      <div className="mt-fluid-lg">
        <div className="c-clip-reel" style={{ "--spread": 1 } as CSSProperties}>
          {Array.from({ length: count }, (_, i) => (
            <div key={i} className="c-clip-reel_item" style={{ "--place": i - (count - 1) / 2 } as CSSProperties}>
              <Skeleton className="size-full rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** See PricingExplorer.tsx */
function Pricing() {
  const { plans, trial } = useSite().pricing;
  const count = plans.length + (trial.isOn ? 1 : 0);
  return (
    <div className="container-sm pt-safe-header">
      <div className="mb-fluid-lg flex flex-col gap-fluid-xs">
        <Title widths={["9em"]} />
        <Text widths={["30em"]} />
      </div>
      <div className={clsx("grid grid-cols-1 gap-gutter max-sm:gap-3", planColumns(count))}>
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="grid content-start gap-fluid-sm rounded-lg bg-white p-[clamp(1.25rem,1.9vw,2.25rem)]">
            <Skeleton className="h-16 w-24 rounded-md" />
            <Skeleton className="h-10 w-4/5 rounded-md" />
            <Skeleton className="h-12 rounded-full" />
            <SkeletonLines widths={["90%", "75%", "85%", "60%"]} />
            <Skeleton className="h-(--button-size-md) rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** See ContactPage.tsx */
const Contact = () => (
  <div className="container-sm pt-safe-header">
    <div className="grid grid-cols-1 gap-x-fluid-2xl gap-y-fluid-lg md:grid-cols-2">
      <div className="flex flex-col gap-fluid-md">
        <div className="flex flex-col gap-fluid-sm">
          <Title widths={["7em", "5em"]} />
          <Text widths={["26em", "18em"]} />
        </div>
        <div className="grid gap-3">
          <Skeleton className="h-20 rounded-md" />
          <Skeleton className="h-20 rounded-md" />
        </div>
      </div>
      <div className="grid grid-cols-2 content-start gap-5 max-md:hidden">
        {[false, false, false, false, true].map((isLarge, i) => (
          <div key={i} className={clsx("grid gap-2", isLarge && "col-span-2")}>
            <Skeleton className="h-4 w-28 rounded-[4px]" />
            <Skeleton className={clsx(isLarge ? "h-28" : "h-14", "rounded-md")} />
          </div>
        ))}
        <Skeleton className="h-(--button-size-md) w-52 rounded-full" />
      </div>
    </div>
  </div>
);

/** See LegalPage.tsx */
const Legal = () => (
  <div className="container-sm pt-safe-header">
    <div className="grid grid-cols-1 gap-gutter md:grid-cols-14">
      <div className="heading-lg md:col-span-5">
        <SkeletonLines widths={["6em"]} />
      </div>
      <div className="grid gap-fluid-md md:col-span-9">
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <Skeleton className="mb-4 h-7 w-48 rounded-[6px]" />
            <SkeletonLines widths={["100%", "96%", "98%", "60%"]} className="text-lg" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

function Portfolio() {
  const { portfolio, categories } = useSite();
  return (
    <Top hasVideo={!!useVideoAt()("portfolio.top")} isShort>
      <div className="mb-fluid-md flex flex-wrap gap-2 md:gap-2.5">
        {["All", ...categories.map(({ name }) => name)].map((name) => (
          <Skeleton key={name} className="text-md-medium h-11 rounded-full px-4 leading-none lg:px-5">
            {name}
          </Skeleton>
        ))}
      </div>
      <Cards count={portfolio.length} />
    </Top>
  );
}

function Services() {
  const { services } = useSite();
  return (
    <Top hasVideo={!!useVideoAt()("services.top")}>
      <Cards count={services.length + 1} />
    </Top>
  );
}

/** The title of a page without buttons and without a clip */
const Plain = ({ children }: { children: ReactNode }) => (
  <div className="container-sm pt-safe-header">
    <div className="mb-fluid-lg flex flex-col gap-fluid-xs">
      <Title widths={["8em"]} />
      <Text widths={["30em"]} />
    </div>
    {children}
  </div>
);

/** See PostList.tsx */
const Blog = () => (
  <Plain>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className="flex items-center gap-fluid-md border-t border-ink-500/15 py-fluid-sm max-sm:gap-4">
        <Skeleton className="aspect-9/16 w-20 shrink-0 rounded-[12px] md:w-28 md:rounded-[16px]" />
        <SkeletonLines widths={["18em", "24em"]} className="heading-xs min-w-0 grow" />
      </div>
    ))}
  </Plain>
);

/** See PostPage.tsx */
const Article = () => (
  <div className="container-sm grid gap-fluid-md pt-safe-header">
    <Skeleton className="h-5 w-32 rounded-[4px]" />
    <div className="heading-title">
      <SkeletonLines widths={["11em", "8em"]} />
    </div>
    <SkeletonLines widths={["100%", "96%", "98%", "60%"]} className="text-lg max-w-[68ch]" />
    <SkeletonLines widths={["97%", "100%", "45%"]} className="text-lg max-w-[68ch]" />
  </div>
);

/** See FaqPage.tsx */
const Faq = () => (
  <Plain>
    <div className="grid gap-x-fluid-lg gap-y-fluid-sm md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
      <Skeleton className="h-8 w-48 rounded-[8px]" />
      <div className="grid gap-2">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-16 rounded-md" />
        ))}
      </div>
    </div>
  </Plain>
);

function Other({ pathname }: { pathname: string }) {
  const videoAt = useVideoAt();
  if (pathname.startsWith("/blog/")) return <Article />;
  const slug = pathname.split("/")[2];
  return <Top hasVideo={!!videoAt(slug ? `service.top.${slug}` : pathname === "/about" ? "about.top" : "how.top")} />;
}

const pages: Record<string, () => ReactNode> = {
  "/": () => <Home />,
  "/services": () => <Services />,
  "/portfolio": () => <Portfolio />,
  "/pricing": () => <Pricing />,
  "/get-in-touch": () => <Contact />,
  "/blog": () => <Blog />,
  "/faq": () => <Faq />,
  "/privacy": () => <Legal />,
  "/terms": () => <Legal />,
  "/refund-policy": () => <Legal />,
};

/** What stands on the screen while a page is on its way, and the connection is slow */
export const PageSkeleton = ({ pathname }: { pathname: string }) => (
  <div className="c-page-skeleton" aria-hidden="true">
    {pages[pathname]?.() ?? <Other pathname={pathname} />}
  </div>
);
