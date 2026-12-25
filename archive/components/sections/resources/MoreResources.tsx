import clsx from "clsx";
import { ExternalLink } from "lucide-react";
import type { CSSProperties } from "react";
import { ArrowRightIcon } from "@/components/icons/arrows";
import { IconButton } from "@/components/ui/IconButton";
import { Link } from "@/components/ui/Link";

const items = [
  { title: "What’s New", text: "The latest features, improvements and bug fixes", href: "/whats-new", color: "#C88AFA" },
  {
    title: "The Social Social Club",
    text: "Our community for social media pros: IRL meetups and online events, hosted by Slate.",
    href: "/events",
    color: "#2796F1",
  },
  {
    title: "Help Center",
    text: "Get answers, explore helpful resources, and learn how to make the most of Slate.",
    href: "https://support.slateteams.com/",
  },
];

/** The large links below every list of articles */
export const MoreResources = () => (
  <section className="container-sm my-fluid-xl">
    <div className="surface white @container py-unit-md md:py-fluid-2xl">
      <ul className="m-0 grid list-none grid-cols-1 gap-gutter p-0 @lg:grid-cols-2">
        {items.map(({ title, text, href, color }) => (
          <li
            key={title}
            className={clsx(
              "group relative isolate flex flex-col justify-between rounded-md p-fluid-md before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:origin-center before:transform-gpu before:rounded-md before:transition-[transform,scale] before:duration-(--transition-duration-fast) before:ease-bounce before:content-[''] md:rounded-lg md:p-fluid-lg md:before:rounded-lg md:[@media(hover:hover)]:hover:before:scale-101",
              color ? "dark before:bg-(--accent-color) @lg:aspect-539/400" : "before:bg-neutral-300 @lg:col-span-2 @lg:aspect-1098/378",
            )}
            style={{ "--accent-color": color } as CSSProperties}
          >
            <Link className="absolute inset-0 z-1" href={href} aria-label={title} {...(!color && { target: "_blank", rel: "noopener" })} />
            <div className="relative z-0 flex items-center gap-4">
              <h2 className="heading-lg max-w-[16ch] text-pretty text-forest-500 dark:text-white">{title}</h2>
              {!color && <ExternalLink className="mt-[0.5em] size-6 shrink-0 text-forest-300" strokeWidth={1.75} aria-hidden="true" />}
            </div>
            <div className="relative z-0 mt-fluid-2xl flex items-end justify-between gap-fluid-md">
              <p className="text-lg max-w-[32ch] text-pretty text-forest-300 dark:text-white">{text}</p>
              <IconButton
                icon={ArrowRightIcon}
                variant="white"
                decorative
                className="shrink-0 pointer-fine:group-hover:before:scale-110 pointer-fine:group-hover:after:scale-110 pointer-fine:group-hover:after:opacity-100"
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
