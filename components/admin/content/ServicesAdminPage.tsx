"use client";

import { ChevronRight, Film } from "lucide-react";
import { Suspense } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { moved, MoveButtons, Page, Panel, Tag, Toggle } from "@/components/admin/ui";
import { Poster } from "@/components/ui/Poster";
import { videoAt } from "@/lib/cms/places";
import { toVideo } from "@/lib/cms/video";
import type { Service } from "@/lib/page-content";
import { ServiceEditor } from "./ServiceEditor";
import { useParam } from "./useParam";

export const ServicesAdminPage = () => (
  <Suspense>
    <Services />
  </Suspense>
);

/** The list of all services, or the one that is being edited */
function Services() {
  const { site, change } = useAdmin();
  const [slug, open] = useParam("service", true);
  const chosen = site.services.find((service) => service.slug === slug);
  if (chosen) return <ServiceEditor key={chosen.slug} service={chosen} onClose={() => open("")} />;

  const { services } = site;
  const show = (service: Service, isShown: boolean) =>
    change(
      "services",
      (list) => list.map((other) => (other.slug === service.slug ? { ...other, isHidden: !isShown } : other)),
      `${isShown ? "Showed" : "Hid"} the service ${service.name}`,
    );
  return (
    <Page
      title="Services"
      text="Each service has a card on Home and on Services, a place in the menu and a page of its own. They stand on the website in this order."
    >
      <Panel>
        <ul className="grid list-none gap-2 p-0">
          {services.map((service, i) => (
            <li key={service.slug} className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 rounded-[16px] p-2 ring-1 ring-ink-500/12 ring-inset">
              <button
                type="button"
                onClick={() => open(service.slug)}
                className="flex min-h-14 min-w-0 grow basis-60 cursor-pointer items-center gap-3 rounded-[12px] pr-2 text-left transition-colors hover:bg-neutral-300"
              >
                <Picture slug={service.slug} />
                <span className="min-w-0 grow">
                  <span className="flex flex-wrap items-center gap-2 text-[1rem] leading-tight font-semibold">
                    {service.name}
                    {service.isHidden && <Tag tone="warn">Hidden</Tag>}
                  </span>
                  <span className="mt-1 line-clamp-2 text-[0.875rem] leading-snug text-ink-300">{service.text}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-ink-300" strokeWidth={2} aria-hidden="true" />
              </button>
              <div role="group" aria-label={service.name} className="flex items-center gap-1.5 pr-1">
                <MoveButtons
                  index={i}
                  count={services.length}
                  name={service.name}
                  onMove={(to) => change("services", (list) => moved(list, i, to), `Moved the service ${service.name}`)}
                />
                <div className="ml-2">
                  <Toggle label="Show" checked={!service.isHidden} onChange={(isShown) => show(service, isShown)} />
                </div>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-[68ch] text-[0.875rem] leading-normal text-pretty text-ink-300">
          A new service needs a page and an address of its own, and that needs the database, so for now you can change, hide and reorder these {services.length}
          .
        </p>
      </Panel>
    </Page>
  );
}

/** The thumbnail of the main clip of a service */
function Picture({ slug }: { slug: string }) {
  const { site } = useAdmin();
  const item = site.media.find(({ id }) => id === videoAt(site.places, `service.${slug}`));
  return (
    <span className="flex aspect-9/16 h-14 shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-neutral-500">
      {item ? <Poster src={toVideo(item).poster} className="size-full object-cover" /> : <Film className="size-4 text-ink-300" aria-hidden="true" />}
    </span>
  );
}
