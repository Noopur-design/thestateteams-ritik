import type { ReactNode } from "react";
import { ArrowRightIcon } from "@/components/icons/arrows";
import { IconButton } from "@/components/ui/IconButton";
import { Link } from "@/components/ui/Link";
import { Media } from "@/components/ui/Media";
import { getImage } from "@/lib/images";

type LinkTilesProps = {
  title: string;
  /** A button under the title */
  action?: ReactNode;
  /** `image` is a file name from public/images */
  links: { href: string; title: string; image: string }[];
};

/** A title on the left and links to other pages, with pictures, on the right */
export const LinkTiles = ({ title, action, links }: LinkTilesProps) => (
  <section className="container-sm">
    <div className="grid grid-cols-1 items-start gap-fluid-xl md:grid-cols-16 md:gap-gutter">
      <div className="flex flex-col items-start gap-fluid-sm md:col-span-6">
        <h2 className="heading-md max-w-[26ch] text-pretty text-forest-500">{title}</h2>
        {action}
      </div>
      <ul className="flex list-none flex-col gap-2.5 p-0 md:col-span-8 md:col-start-9">
        {links.map(({ href, title, image }) => (
          <li key={href}>
            <article className="white group relative isolate flex items-center gap-5 rounded-md bg-white pr-fluid-sm! before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:origin-center before:transform-gpu before:rounded-md before:bg-white before:transition-[transform,scale] before:duration-(--transition-duration-fast) before:ease-bounce before:content-[''] max-md:p-fluid-xs md:p-4.75 motion-safe:md:[@media(hover:hover)]:hover:before:scale-x-101 motion-safe:md:[@media(hover:hover)]:hover:before:scale-y-106">
              <Link className="absolute inset-0 z-1" href={href} aria-label={title} />
              <div className="size-15 shrink-0 overflow-hidden rounded-sm">
                <Media image={getImage(image)} sizes="60px" className="size-full" />
              </div>
              <h3 className="heading-xs relative min-w-0 flex-1 leading-[105%] font-medium text-pretty text-forest-500">{title}</h3>
              <IconButton
                icon={ArrowRightIcon}
                variant="white"
                decorative
                className="shrink-0 p-2.5 motion-safe:transition-colors motion-safe:duration-(--transition-duration-fast) motion-safe:ease-[var(--ease)] md:[@media(hover:hover)]:group-hover:text-white md:[@media(hover:hover)]:group-hover:before:scale-110 md:[@media(hover:hover)]:group-hover:after:scale-110 md:[@media(hover:hover)]:group-hover:after:bg-forest-500 md:[@media(hover:hover)]:group-hover:after:opacity-100"
              />
            </article>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
