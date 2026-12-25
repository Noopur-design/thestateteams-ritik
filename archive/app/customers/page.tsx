import { CarouselHeader } from "@/components/sections/CarouselHeader";
import { CarouselStandout, type StandoutSlide } from "@/components/sections/customers/CarouselStandout";
import { Coverflow } from "@/components/sections/customers/Coverflow";
import { CustomerStories } from "@/components/sections/customers/CustomerStories";
import { FeedShowcase } from "@/components/sections/customers/FeedShowcase";
import { ShapeUnzip } from "@/components/sections/customers/ShapeUnzip";
import { LogoRail } from "@/components/sections/LogoRail";
import { TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { Button } from "@/components/ui/Button";
import { CursorWord } from "@/components/ui/CursorWord";
import { InlineAnimation, Pop, PopTitle, Words } from "@/components/ui/PopTitle";
import { SplitLines } from "@/components/ui/SplitLines";
import { getImage } from "@/lib/images";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Slate Customers: 400+ Brands, Teams, and Publishers | Slate",
  "See how the NFL, Amazon, Atlassian, Arsenal, and 400+ brands create on-brand content with Slate. Customer stories, quotes, and case studies.",
);

const footballPosts = [
  "1792533596-49ers6.webp",
  "1792533596-49ers7.webp",
  "1792533596-49ers9.webp",
  "1792533596-49ers8.webp",
  "1792533597-49ers2.webp",
  "1792533596-49ers4.webp",
];

const amazonPosts = [
  "1792534279-amazon6.webp",
  "1792534279-amazon1.webp",
  "1792534279-amazon4.webp",
  "1792534589-amazon8.webp",
  "1792534279-amazong5.webp",
  "1792534279-amazon2.webp",
];

const videos: StandoutSlide[] = [
  {
    title: "Detroit Pistons",
    video: { id: "Dy801NMml3Hfw1pMBRjGfUYj5DmQNaPG00", poster: "/images/video-Dy801NMml3Hfw1pM-7d2145.jpg" },
  },
  {
    title: "Sierra Nevada collaborates in Slate",
    video: { id: "fCLEpkNszxLlQfZwKobPvuFizgIOmwnX", poster: "/images/video-fCLEpkNszxLlQfZw-df4e8d.jpg" },
  },
  {
    title: "Day in the life: Houston Rockets social",
    image: getImage("1790959447-carousel-standout-2-2ffa1b.webp"),
  },
  {
    title: "National Women’s Soccer League",
    video: { id: "oHZpY2uwbG7DUj11z4XWuaSxgf501W02En", poster: "/images/video-oHZpY2uwbG7DUj11-f37b2e.jpg" },
  },
];

const testimonials = [
  "gemma-donahoe",
  "angela-leaf",
  "sarah-morse",
  "adena-jones",
  "christine-thuruthiyil",
  "chas-truslow",
  "daniel-venn",
  "jason-miller",
  "jacqui-morgan",
];

const logos = [
  ...["new-york-knicks", "amazon", "mlb", "atlassian", "dallas-cowboys", "kroger", "mls", "chime"],
  ...["golden-state-warriors", "usaa", "arsenal", "western-digital", "nascar", "fanatics", "university-of-michigan", "wilson"],
  ...["the-athletic", "nbc-sports", "morningstar", "burton", "ea", "coreweave", "sinclair-inc", "sphere-entertainment"],
];

export default function CustomersPage() {
  return (
    <main>
      <div className="pt-safe-header">
        <Hero />
        <FeedShowcase />
        <EverydayLife />
        <InAction />
        <div className="mb-fluid-3xl">
          <CustomerStories />
          <TestimonialsCarousel
            ids={testimonials}
            header={
              <CarouselHeader>
                <h2>
                  <CursorWord>
                    More than <strong>400 brands</strong> have already made Slate part of their daily workflow.
                  </CursorWord>
                </h2>
              </CarouselHeader>
            }
          />
          <div className="my-fluid-3xl">
            <LogoRail ids={logos} />
          </div>
        </div>
      </div>
    </main>
  );
}

const Hero = () => (
  <section className="container-sm mt-fluid-lg">
    <div className="grid grid-cols-1 gap-x-gutter gap-y-fluid-2xl md:grid-cols-12">
      <div className="flex flex-col items-start gap-fluid-sm md:col-span-5 md:col-start-8 md:row-start-1 md:pt-fluid-2xl">
        <h1 className="enter-pop text-lg inline-block text-forest-300">Customers</h1>
        <SplitLines>
          <h2 className="heading-xl max-w-[16ch] text-pretty text-forest-500">The proof is in the feed. See what real social teams create with Slate.</h2>
        </SplitLines>
      </div>
      <div className="enter-fade-left max-md:pr-[50%] max-sm:pr-0 md:col-span-6 md:col-start-1 md:row-start-1">
        <Coverflow images={footballPosts.map((name) => getImage(name))} background="#AA0000" />
      </div>
    </div>
  </section>
);

const EverydayLife = () => (
  <section className="container-sm my-fluid-4xl md:my-fluid-6xl">
    <div className="grid grid-cols-1 gap-x-gutter gap-y-fluid-2xl md:grid-cols-12">
      <div className="max-md:pl-[50%] max-sm:pl-0 md:col-span-6 md:col-start-7 md:row-start-1">
        <Coverflow images={amazonPosts.map((name) => getImage(name))} background="#FF6201" direction={-1} />
      </div>
      <div className="flex flex-col items-start gap-fluid-sm md:col-span-5 md:col-start-1 md:row-start-1">
        {/* Moves the text down to about a quarter of the height of the pictures */}
        <div className="h-[calc(28%-var(--spacing-fluid-sm))] shrink-0 max-md:hidden" aria-hidden="true" />
        <div className="grid gap-x-gutter md:grid-cols-6">
          <p className="heading-xs text-forest-300 md:col-span-5 xl:col-span-4">
            Slate makes everyday life easier for social teams. Less back-and-forth, fewer roadblocks, more content out the door, and everything stays on
            brand. That’s why teams of all sizes rely on Slate every day.
          </p>
        </div>
        <Button href="https://app.slateteams.com/onboarding" target="_blank" rel="noopener">
          <span>Start for free</span>
        </Button>
      </div>
    </div>
  </section>
);

/** Ribbons that open to a dark room with videos in it */
const InAction = () => (
  <div className="white relative overflow-hidden selection:bg-neutral-300! selection:text-forest-500!">
    <div className="pointer-events-none absolute inset-x-0 top-[calc(50vw-200px)] bottom-0 md:top-[calc(45vw-200px)]" data-header-theme="primary" />
    <div className="pointer-events-none absolute inset-x-0 top-[58%] bottom-0 z-0 bg-forest-500" aria-hidden="true" />
    <ShapeUnzip>
      <PopTitle>
        <h2 className="heading-3xl text-center text-balance text-white">
          <Words>See Slate</Words>
          <br />
          <Words>in</Words>{" "}
          <Pop>
            <span className="contents" data-rive-plays-reduced="">
              <InlineAnimation name="timer" />
            </span>
          </Pop>{" "}
          <Words>action</Words>
        </h2>
      </PopTitle>
    </ShapeUnzip>
    <CarouselStandout slides={videos} />
  </div>
);
