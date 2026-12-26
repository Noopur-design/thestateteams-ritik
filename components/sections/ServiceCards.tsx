"use client";

import { useLinks, useSite, useText, useVideoAt } from "@/components/cms/SiteProvider";
import { LogoMark } from "@/components/icons/LogoMark";
import { Button } from "@/components/ui/Button";
import { ClipCard } from "@/components/ui/ClipCard";
import { Link } from "@/components/ui/Link";

/** All services, each with its own clip, and one card for everything else. `hasText`: with the line about each service under it. */
export function ServiceCards({
  place,
  hasText,
}: {
  /** Where the cards stand, for their clips: see lib/cms/places.ts */ place: "home.card" | "services.card";
  hasText?: boolean;
}) {
  const { services } = useSite();
  const { getStarted } = useLinks();
  const text = useText();
  const videoAt = useVideoAt();
  return (
    <ul className="grid list-none grid-cols-2 gap-x-gutter gap-y-fluid-md p-0 max-sm:gap-x-3 max-sm:gap-y-3 sm:grid-cols-4">
      {services
        .filter(({ isHidden }) => !isHidden)
        .map((service) => (
          <li key={service.slug}>
            <Link href={`/services/${service.slug}`} className="group/card block">
              <ClipCard video={videoAt(`${place}.${service.slug}`)}>
                <h3 className="text-lg absolute top-3 left-3 rounded-full bg-white px-3.5 py-2 leading-none font-semibold text-ink-500 md:top-4 md:left-4 md:px-4 md:py-2.5">
                  {service.name}
                </h3>
              </ClipCard>
              {hasText && <p className="text-lg mt-3.5 font-normal text-pretty text-ink-300 max-sm:hidden">{service.text}</p>}
            </Link>
          </li>
        ))}
      <li>
        <div className="@container flex aspect-9/16 flex-col items-center justify-between gap-4 rounded-[20px] bg-ink-500 text-white md:rounded-[28px]">
          <p className="w-full px-[9cqi] pt-[9cqi] text-[15cqi] leading-[1.02] font-bold tracking-[-0.03em]">{text("else.title")}</p>
          <LogoMark className="w-[64cqi] text-accent" />
          <div className="w-full px-[7cqi] pb-[7cqi]">
            <Button href={getStarted.href} variant="accent" fullWidth>
              {text("else.button")}
            </Button>
          </div>
        </div>
      </li>
    </ul>
  );
}
