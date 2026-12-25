import { Media } from "@/components/ui/Media";
import { Rail } from "@/components/ui/Rail";
import logos from "@/content/logos.json";
import { getImage } from "@/lib/images";

type Logo = { name: string; industry?: string; image: string };

/** Customer logos moving past in a row. `ids` are names from content/logos.json. */
export const LogoRail = ({ ids }: { ids: string[] }) => (
  <Rail>
    {ids.map((id) => {
      const { name, industry, image } = (logos as Record<string, Logo>)[id];
      return (
        <article key={id} className="relative shrink-0 max-md:w-[16.75rem] md:w-[19.75rem]">
          <div
            className="pointer-events-none absolute inset-0 origin-center rounded-lg bg-white motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-bounce [.c-rail.is-dragging_&]:motion-safe:scale-95"
            aria-hidden="true"
          />
          <div className="relative flex items-center max-md:gap-2.5 max-md:p-3.5 md:gap-5.5 md:p-7.5">
            <div className="size-16 shrink-0 overflow-hidden rounded-md">
              <Media image={getImage(image)} sizes="64px" className="size-full" imageClassName="object-contain!" />
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-md-medium truncate text-forest-500">{name}</p>
              {industry && <p className="text-sm truncate text-forest-300">{industry}</p>}
            </div>
          </div>
        </article>
      );
    })}
  </Rail>
);
