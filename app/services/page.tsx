import clsx from "clsx";
import { EditingStyles } from "@/components/sections/EditingStyles";
import { PageTop } from "@/components/sections/PageTop";
import { ServicePicture } from "@/components/sections/ServicePicture";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Link } from "@/components/ui/Link";
import { serviceMedia } from "@/content/media";
import { services } from "@/content/services";
import type { Service } from "@/lib/page-content";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Video Clipping Services",
  "Short-form clipping for podcasts, talking-head videos, interviews, gaming, educational content, business and SaaS videos, and livestream recordings.",
);

const fan = [serviceMedia.gaming.sample, serviceMedia.podcast.sample, serviceMedia.business.sample];

export default function ServicesPage() {
  return (
    <main>
      <PageTop title="One team for every kind of *footage*." color="orange" text="Pick what you record. We know how to cut it for a vertical screen.">
        <div className="flex justify-center py-[2%]" aria-hidden="true">
          {fan.map((video, i) => (
            <div
              key={video.src}
              className="aspect-9/16 w-[34%] max-w-64 overflow-hidden rounded-lg shadow-[0_18px_50px_rgba(6,25,26,0.22)] not-first:-ml-[6%]"
              style={{ rotate: `${(i - 1) * 7}deg`, translate: `0 ${i === 1 ? 0 : 7}%`, zIndex: i === 1 ? 1 : 0 }}
            >
              <InlineVideo video={video} />
            </div>
          ))}
        </div>
      </PageTop>
      <section className="container-sm my-section">
        <h2 className="sr-only">All services</h2>
        <ul className="grid list-none grid-cols-2 gap-x-3 gap-y-5 p-0 sm:grid-cols-6 sm:gap-x-gutter sm:gap-y-fluid-lg">
          {services.map((service, i) => {
            // Two wide ones, three smaller ones, two wide ones. On phones the first one takes the whole row.
            const isSmall = i > 1 && i < 5;
            return (
              <li key={service.slug} className={clsx(i === 0 && "max-sm:col-span-2", isSmall ? "sm:col-span-2" : "sm:col-span-3")}>
                <ServiceCard {...service} ratio={clsx(i === 0 && "max-sm:aspect-3/2", isSmall ? "sm:aspect-6/5" : "sm:aspect-3/2")} />
              </li>
            );
          })}
        </ul>
      </section>
      <EditingStyles />
    </main>
  );
}

const ServiceCard = ({ ratio, ...service }: Service & { ratio: string }) => (
  <Link href={`/services/${service.slug}`} className="group/card block">
    <div className={clsx("aspect-square overflow-hidden rounded-lg max-sm:rounded-[20px]", ratio)}>
      <div className="size-full motion-safe:transition-transform motion-safe:duration-(--transition-duration-slow) motion-safe:ease-out md:[@media(hover:hover)]:group-hover/card:scale-104">
        <ServicePicture {...service} />
      </div>
    </div>
    <h3 className="heading-sm mt-4 leading-tight font-semibold max-sm:mt-2.5">{service.name}</h3>
    <p className="text-lg mt-1 font-normal text-pretty text-forest-300 max-sm:hidden">{service.text}</p>
  </Link>
);
