import clsx from "clsx";
import { Button } from "@/components/ui/Button";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Link } from "@/components/ui/Link";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { allServices, getStarted } from "@/content/links";
import { services } from "@/content/services";
import type { Service } from "@/lib/page-content";

/** All services as colored tiles with a sample clip, and one tile for everything else */
export const ServiceTiles = () => (
  <section className="container-sm my-section">
    <SectionTitle
      color="lavender"
      action={
        <Button href={allServices.href} variant="white" className="max-sm:hidden">
          {allServices.label}
        </Button>
      }
    >
      We clip whatever you *record*.
    </SectionTitle>
    <ul className="grid list-none grid-cols-2 gap-gutter p-0 max-sm:gap-2.5 sm:grid-cols-4">
      {services.map((service) => (
        <li key={service.slug}>
          <Tile {...service} />
        </li>
      ))}
      <li>
        <div className="@container flex aspect-3/4 flex-col justify-between gap-4 rounded-lg bg-forest-500 p-[clamp(1rem,8cqi,1.75rem)] text-white">
          <p className="text-[clamp(1.5rem,17cqi,3.5rem)] leading-[1.02] font-bold tracking-[-0.03em]">Got something else?</p>
          <Button href={getStarted.href} variant="slate" fullWidth>
            Ask us
          </Button>
        </div>
      </li>
    </ul>
  </section>
);

const Tile = ({ slug, name, media, color, isDark }: Service) => (
  <Link
    href={`/services/${slug}`}
    className={clsx("group/tile @container relative block aspect-3/4 overflow-hidden rounded-lg", isDark ? "text-white" : "text-forest-500")}
    style={{ backgroundColor: color }}
  >
    <h3 className="p-[clamp(0.875rem,8cqi,1.75rem)] text-[clamp(1.125rem,9cqi,2rem)] leading-none font-semibold tracking-[-0.02em]">{name}</h3>
    <div className="absolute inset-x-[17%] top-[23%] aspect-9/16 overflow-hidden rounded-t-md shadow-[0_18px_50px_rgba(6,25,26,0.28)] motion-safe:transition-[translate,scale] motion-safe:duration-(--transition-duration) motion-safe:ease-bounce md:rounded-t-[20px] md:[@media(hover:hover)]:group-hover/tile:-translate-y-[4%] md:[@media(hover:hover)]:group-hover/tile:scale-104">
      <InlineVideo video={media.sample} />
    </div>
  </Link>
);
