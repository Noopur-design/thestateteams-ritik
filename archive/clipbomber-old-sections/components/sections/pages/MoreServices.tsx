import { LinkTiles } from "@/components/sections/LinkTiles";
import { Button } from "@/components/ui/Button";
import { allServices } from "@/content/links";
import { services } from "@/content/services";

/** Links to the other services */
export const MoreServices = ({ current }: { /** The service of this page */ current: string }) => (
  <LinkTiles
    title="More services"
    action={
      <Button href={allServices.href} variant="white">
        <span>{allServices.label}</span>
      </Button>
    }
    links={services.filter(({ slug }) => slug !== current).map(({ slug, title, cover }) => ({ href: `/services/${slug}`, title, image: cover }))}
  />
);
