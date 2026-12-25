import { CarouselHeader } from "@/components/sections/CarouselHeader";
import { EditingStyles } from "@/components/sections/EditingStyles";
import { Audience } from "@/components/sections/home/Audience";
import { BrandHub } from "@/components/sections/home/BrandHub";
import { Collaborate } from "@/components/sections/home/Collaborate";
import { FormatCrop } from "@/components/sections/home/FormatCrop";
import { FromTo } from "@/components/sections/home/FromTo";
import { HeroCarousel } from "@/components/sections/home/HeroCarousel";
import { ImageDragger } from "@/components/sections/home/ImageDragger";
import { Intro } from "@/components/sections/home/Intro";
import { Island } from "@/components/sections/home/Island";
import { MediaHub } from "@/components/sections/home/MediaHub";
import { MoveResizeRotate } from "@/components/sections/home/MoveResizeRotate";
import { OneHome } from "@/components/sections/home/OneHome";
import { PhoneClip } from "@/components/sections/home/PhoneClip";
import { PromptBar } from "@/components/sections/home/PromptBar";
import { ScrollBars } from "@/components/sections/home/ScrollBars";
import { Values } from "@/components/sections/home/Values";
import { VideoDragger } from "@/components/sections/home/VideoDragger";
import { VideoSplitter } from "@/components/sections/home/VideoSplitter";
import { Included } from "@/components/sections/pricing/Included";
import { PlanGrid } from "@/components/sections/pricing/PlanGrid";
import { Questions } from "@/components/sections/Questions";
import { ServicesCarousel } from "@/components/sections/ServicesCarousel";
import { TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { Button } from "@/components/ui/Button";
import { showClientQuotes, testimonials } from "@/content/clients";
import { faq } from "@/content/faq";
import { allServices } from "@/content/links";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "ClipBomber: Short-Form Video Clipping at Scale",
  "AI-powered video clipping for creators, brands and agencies. Turn podcasts, interviews, livestreams and other long videos into short-form clips at scale.",
);

const sectionSpace = "my-fluid-4xl md:my-fluid-5xl";

export default function HomePage() {
  return (
    <main>
      <Island />
      <HeroCarousel />
      <Intro />
      <FromTo />
      <div className={sectionSpace}>
        <Values />
      </div>
      <div>
        <BrandHub />
        <ImageDragger />
      </div>
      <div className={sectionSpace}>
        <ServicesCarousel
          title="Clipping services for every kind of long video."
          action={
            <Button href={allServices.href} variant="white">
              {allServices.label}
            </Button>
          }
        />
      </div>
      <PromptBar />

      {/* How It Works, steps 1 to 3 */}
      <div data-island-section="create">
        <div className="container-sm mt-fluid-4xl">
          <header className="grid gap-x-gutter gap-y-fluid-md max-sm:grid-cols-1 sm:grid-cols-14">
            <CarouselHeader
              action={
                <Button href="/how-it-works" variant="white">
                  How It Works
                </Button>
              }
            >
              <h2 className="text-pretty">From long recording to finished clips, in four steps.</h2>
            </CarouselHeader>
          </header>
        </div>
        <VideoDragger />
        <VideoSplitter />
        <FormatCrop />
        <ScrollBars />
      </div>

      {/* Step 4, the editing styles and the result */}
      <div data-island-section="collaborate">
        <Collaborate />
        <MediaHub />
        <MoveResizeRotate />
        <EditingStyles />
        <PhoneClip />
        <OneHome />
      </div>

      {showClientQuotes && (
        <div className={sectionSpace}>
          <TestimonialsCarousel
            items={testimonials}
            header={
              <CarouselHeader>
                <h2>{testimonials.length ? "What our clients say." : "Client stories, coming soon."}</h2>
              </CarouselHeader>
            }
          />
        </div>
      )}
      <div className={sectionSpace}>
        <Audience />
      </div>
      <section id="pricing" className={`container-sm ${sectionSpace}`}>
        <header className="mb-fluid-xl grid gap-x-gutter gap-y-fluid-md max-sm:grid-cols-1 sm:grid-cols-14">
          <CarouselHeader
            action={
              <Button href="/pricing" variant="white">
                Compare Plans
              </Button>
            }
          >
            <h2 className="text-pretty">Simple monthly plans, priced per clip.</h2>
          </CarouselHeader>
        </header>
        <PlanGrid />
      </section>
      <Included />
      <Questions title="Frequently asked questions" items={faq} />
    </main>
  );
}
