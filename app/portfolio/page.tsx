import { PageTop } from "@/components/sections/PageTop";
import { Portfolio } from "@/components/sections/portfolio/Portfolio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/portfolio",
  "Video Clipping Portfolio by Category",
  "Watch vertical clips by category: podcasts, talking-head videos, interviews, gaming, lessons, business videos, livestreams and real estate.",
);

export default function PortfolioPage() {
  return (
    <main>
      <PageTop title="See the *clips* first." text="Choose a category to see the clips closest to your own videos. Tap one to play it with sound." />
      <section className="container-sm mt-fluid-xl mb-section">
        <h2 className="sr-only">All clips</h2>
        <Portfolio />
      </section>
    </main>
  );
}
