import { CarouselHeader } from "@/components/sections/CarouselHeader";
import { Audience } from "@/components/sections/home/Audience";
import { BrandHub } from "@/components/sections/home/BrandHub";
import { Collaborate } from "@/components/sections/home/Collaborate";
import { FormatCrop } from "@/components/sections/home/FormatCrop";
import { HeroCarousel } from "@/components/sections/home/HeroCarousel";
import { ImageDragger } from "@/components/sections/home/ImageDragger";
import { Intro } from "@/components/sections/home/Intro";
import { Island } from "@/components/sections/home/Island";
import { LogoSection } from "@/components/sections/home/LogoSection";
import { MediaHub } from "@/components/sections/home/MediaHub";
import { MoveResizeRotate } from "@/components/sections/home/MoveResizeRotate";
import { OneHome } from "@/components/sections/home/OneHome";
import { PromptBar } from "@/components/sections/home/PromptBar";
import { ScrollBars } from "@/components/sections/home/ScrollBars";
import { SlateApp } from "@/components/sections/home/SlateApp";
import { VideoDragger } from "@/components/sections/home/VideoDragger";
import { VideoSplitter } from "@/components/sections/home/VideoSplitter";
import { ProductsCarousel } from "@/components/sections/ProductsCarousel";
import { TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { Button } from "@/components/ui/Button";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Slate: The AI Editing Platform for Marketing Teams | Slate",
  "Turn raw footage into finished video by asking, then make the graphics and paid ads to match, inside your brand system. Create more. Edit less. Stay on brand.",
);

const testimonials = [
  "julia-stern",
  "chas-truslow",
  "sarah-morse",
  "angela-leaf",
  "adena-jones",
  "gemma-donahoe",
  "daniel-venn",
  "jason-miller",
  "christine-thuruthiyil",
  "jacqui-morgan",
  "marcela-quintela",
];

const products = ["rio", "brand-hub", "collaboration", "media-hub", "creation-studio", "branded-templates", "captions"];

const sectionSpace = "my-fluid-4xl md:my-fluid-5xl";

export default function HomePage() {
  return (
    <main>
      <Island />
      <HeroCarousel />
      <Intro />
      <LogoSection />
      <div>
        <BrandHub />
        <ImageDragger />
        <PromptBar />
      </div>
      <div data-island-section="create">
        <VideoDragger />
        <VideoSplitter />
        <FormatCrop />
        <ScrollBars />
        <MoveResizeRotate />
        <SlateApp />
      </div>
      <MediaHub />
      <div data-island-section="collaborate">
        <Collaborate />
        <OneHome />
        <div className={sectionSpace}>
          <TestimonialsCarousel
            ids={testimonials}
            header={
              <CarouselHeader
                action={
                  <Button href="/customers" variant="white">
                    See all
                  </Button>
                }
              >
                <h2>Marketing teams at 400+ brands make Slate part of the daily workflow.</h2>
              </CarouselHeader>
            }
          />
        </div>
        <div className={sectionSpace}>
          <Audience />
        </div>
        <div className={sectionSpace}>
          <ProductsCarousel
            title="Everything your marketing team creates, in one place."
            slugs={products}
            action={
              <Button href="/products" variant="white">
                All Products
              </Button>
            }
          />
        </div>
      </div>
    </main>
  );
}
