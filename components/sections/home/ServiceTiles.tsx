import { Button } from "@/components/ui/Button";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Link } from "@/components/ui/Link";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { allServices, getStarted } from "@/content/links";
import { services } from "@/content/services";
import type { Service } from "@/lib/page-content";

/** All services as tiles filled with a sample clip, and one tile for everything else */
export const ServiceTiles = () => (
  <section className="container-sm my-section">
    <SectionTitle
      color="cyan"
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
        <div className="@container flex aspect-3/4 flex-col justify-between gap-4 rounded-lg bg-ink-500 p-[clamp(1rem,8cqi,1.75rem)] text-white">
          <p className="text-[clamp(1.5rem,17cqi,3.5rem)] leading-[1.02] font-bold tracking-[-0.03em]">Got something else?</p>
          <Button href={getStarted.href} variant="coral" fullWidth>
            Ask us
          </Button>
        </div>
      </li>
    </ul>
  </section>
);

const Tile = ({ slug, name, media }: Service) => (
  <Link href={`/services/${slug}`} className="group/tile relative block aspect-3/4 overflow-hidden rounded-lg bg-ink-500">
    <InlineVideo
      video={media.sample}
      // Faces are in the upper part of a clip, so that is the part a shorter tile shows
      className="[&_:is(img,video)]:object-top motion-safe:transition-transform motion-safe:duration-(--transition-duration-slow) motion-safe:ease-out md:[@media(hover:hover)]:group-hover/tile:scale-104"
    />
    <h3 className="text-lg absolute top-3 left-3 rounded-full bg-white px-3.5 py-2 leading-none font-semibold text-ink-500 md:top-4 md:left-4 md:px-4 md:py-2.5">
      {name}
    </h3>
  </Link>
);
