import clsx from "clsx";
import { EditingStyles } from "@/components/sections/EditingStyles";
import { PageTop } from "@/components/sections/PageTop";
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
        <ul className="grid list-none grid-cols-1 gap-x-gutter gap-y-fluid-lg p-0 sm:grid-cols-6">
          {services.map((service, i) => (
            // Two wide ones, three smaller ones, two wide ones
            <li key={service.slug} className={clsx(i > 1 && i < 5 ? "sm:col-span-2" : "sm:col-span-3")}>
              <ServiceCard {...service} ratio={i > 1 && i < 5 ? "sm:aspect-6/5" : "sm:aspect-4/3"} />
            </li>
          ))}
        </ul>
      </section>
      <EditingStyles />
    </main>
  );
}

const ServiceCard = ({ slug, title, text, media, color, ratio }: Service & { ratio: string }) => (
  <Link href={`/services/${slug}`} className="group/card block">
    <div className={clsx("aspect-6/5 overflow-hidden rounded-lg", ratio)} style={{ backgroundColor: color }}>
      <InlineVideo
        video={media.hero}
        className="motion-safe:transition-transform motion-safe:duration-(--transition-duration-slow) motion-safe:ease-out md:[@media(hover:hover)]:group-hover/card:scale-104"
      />
    </div>
    <h3 className="heading-sm mt-4 leading-tight font-semibold">{title}</h3>
    <p className="text-lg mt-1 font-normal text-pretty text-forest-300">{text}</p>
  </Link>
);
