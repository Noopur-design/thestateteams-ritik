import { ArrowRightIcon } from "@/components/icons/arrows";
import { Badge } from "@/components/ui/Badge";
import { IconButton } from "@/components/ui/IconButton";
import { Link } from "@/components/ui/Link";
import { growWithTitle } from "@/lib/hover";
import type { Icon, MediaContent } from "@/lib/page-content";
import { Picture } from "./Picture";

type Props = MediaContent & {
  href: string;
  title: string;
  text: string;
  icon: Icon;
  /** Small label above the title */
  eyebrow?: string;
  isNew?: boolean;
  /** Shape of the picture */
  ratio: string;
};

/** A large card on /products and /solutions. On wide, low screens it gets a smaller button and icon. */
export const ListingCard = ({ href, title, text, icon: Icon, eyebrow, isNew, ratio, ...media }: Props) => (
  <article className="group/tile relative isolate" data-scroll="" data-scroll-offset="10%">
    <div className="enter-fade relative grid gap-gutter rounded-lg max-md:p-unit-md md:grid-cols-2 md:px-fluid-2xl md:py-fluid-2xl [@media(width>=1000px)_and_(min-aspect-ratio:16/7)]:p-fluid-lg [@media(width>=1000px)_and_(min-aspect-ratio:16/8)]:grid-cols-[1.3fr_0.7fr]">
      <div
        className="pointer-events-none absolute inset-0 -z-1 origin-center transform-gpu rounded-lg bg-white will-change-transform motion-safe:scale-95 motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-bounce motion-safe:anim-ready:group-[.is-inview]/tile:scale-100"
        aria-hidden="true"
      />
      <div className="group/copy relative z-1 flex flex-col gap-fluid-md max-md:order-2 lg:pr-[15%]">
        <div className="flex flex-col items-start gap-fluid-sm">
          {eyebrow && (
            <Badge variant="outline" className="text-md-medium">
              {eyebrow}
            </Badge>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="heading-lg text-pretty text-forest-500">
              <Link href={href} tabIndex={-1}>
                {title}
              </Link>
            </h2>
            {isNew && <Badge className="text-md-medium">New</Badge>}
          </div>
          <p className="heading-xs max-w-[38ch] text-pretty text-forest-300">{text}</p>
        </div>
        <div className="[@media(width>=1000px)_and_(min-aspect-ratio:16/8)]:hidden">
          <IconButton icon={ArrowRightIcon} label={title} href={href} size="lg" className={growWithTitle} />
        </div>
        <div className="hidden [@media(width>=1000px)_and_(min-aspect-ratio:16/8)]:contents">
          <IconButton icon={ArrowRightIcon} label={title} href={href} size="md" className={growWithTitle} />
        </div>
        <div className="mt-auto flex size-18.5 items-center justify-center rounded-md bg-neutral-300 max-md:hidden [@media(width>=1000px)_and_(min-aspect-ratio:16/7)]:hidden [@media(width>=1000px)_and_(min-aspect-ratio:16/8)]:size-14">
          <Icon className="size-7" strokeWidth={1.75} aria-hidden="true" />
        </div>
      </div>
      <div
        className="relative z-1 origin-center overflow-hidden rounded-md max-md:order-1 motion-safe:scale-90 motion-safe:transform-gpu motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-bounce motion-safe:anim-ready:group-[.is-inview]/tile:scale-100"
        style={{ aspectRatio: ratio }}
      >
        <Link className="block size-full" href={href} tabIndex={-1} aria-label={title}>
          <Picture {...media} />
        </Link>
      </div>
    </div>
  </article>
);
