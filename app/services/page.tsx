import { EditingStyles } from "@/components/sections/EditingStyles";
import { PageTop } from "@/components/sections/PageTop";
import { ServiceCards } from "@/components/sections/ServiceCards";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/services",
  "Video Clipping Services in India",
  "We clip podcasts, talking-head videos, interviews, gaming, lessons, business videos and livestreams into vertical videos for Reels and Shorts.",
);

export default function ServicesPage() {
  return (
    <main>
      <PageTop title="One team for every kind of *footage*." text="Pick what you record. We know how to cut it for a vertical screen." />
      <section className="container-sm mt-fluid-xl mb-section">
        <h2 className="sr-only">All services</h2>
        <ServiceCards hasText />
      </section>
      <EditingStyles />
    </main>
  );
}
