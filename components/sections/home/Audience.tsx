import { LinkTiles } from "@/components/sections/LinkTiles";
import { Button } from "@/components/ui/Button";
import { allServices } from "@/content/links";
import { services } from "@/content/services";

/** Who we work with. Every tile leads to the service that fits. */
export const Audience = () => (
  <LinkTiles
    title="For creators, brands, agencies and media teams with more footage than time."
    action={
      <Button href={allServices.href} variant="white">
        {allServices.label}
      </Button>
    }
    links={services.map(({ slug, audience, cover }) => ({ href: `/services/${slug}`, title: audience, image: cover }))}
  />
);
