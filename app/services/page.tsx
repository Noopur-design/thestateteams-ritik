import { ArrowRightIcon } from "@/components/icons/arrows";
import { Coverflow } from "@/components/sections/Coverflow";
import { EditingStyles } from "@/components/sections/EditingStyles";
import { ListingCard } from "@/components/sections/pages/ListingCard";
import { ListingHero, Underlined } from "@/components/sections/pages/ListingHero";
import { ListingStack } from "@/components/sections/pages/ListingStack";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Link } from "@/components/ui/Link";
import { Media } from "@/components/ui/Media";
import { getStarted, viewPricing } from "@/content/links";
import { heroMedia, serviceMedia } from "@/content/media";
import { services } from "@/content/services";
import { growWithTitle } from "@/lib/hover";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Video Clipping Services",
  "Short-form clipping for podcasts, talking-head videos, interviews, gaming, educational content, business and SaaS videos, and livestream recordings.",
);

export default function ServicesPage() {
  return (
    <main>
      <ListingStack>
        <ListingHero name="Services">
          Whatever you record, we <Underlined>clip it</Underlined> for every vertical feed.
        </ListingHero>
        {services.map(({ slug, title, text, icon, cover }) => (
          <ListingCard key={slug} href={`/services/${slug}`} title={title} text={text} icon={icon} image={cover} ratio="6 / 5" />
        ))}
      </ListingStack>
      <SampleClips />
      <EditingStyles />
      <Process />
    </main>
  );
}

/** The first frame of every sample clip in content/media.ts */
const stills = Object.values(serviceMedia).map(({ sample: { poster = "", width, height } }) => ({ src: poster, alt: "", width, height }));

const SampleClips = () => (
  <section className="container-sm my-fluid-4xl md:my-fluid-6xl">
    <div className="grid grid-cols-1 gap-x-gutter gap-y-fluid-2xl md:grid-cols-12">
      <div className="max-md:pl-[50%] max-sm:pl-0 md:col-span-6 md:col-start-7 md:row-start-1">
        <Coverflow images={stills} background="var(--color-lavender)" direction={-1} />
      </div>
      <div className="flex flex-col items-start gap-fluid-sm md:col-span-5 md:col-start-1 md:row-start-1">
        {/* Moves the text down to about a quarter of the height of the pictures */}
        <div className="h-[calc(28%-var(--spacing-fluid-sm))] shrink-0 max-md:hidden" aria-hidden="true" />
        <h2 className="heading-xl max-w-[16ch] text-pretty text-forest-500">Clips that look at home in the feed.</h2>
        <p className="heading-xs max-w-[34ch] text-pretty text-forest-300">
          Vertical, captioned and framed around the person who is talking. Drag the wheel to look around.
        </p>
        <Button href={getStarted.href}>
          <span>{getStarted.label}</span>
        </Button>
      </div>
    </div>
  </section>
);

const Process = () => (
  <section className="container-sm my-fluid-xl">
    <div className="grid grid-cols-1 items-center gap-x-gutter gap-y-fluid-2xl overflow-hidden rounded-lg bg-neutral-500 p-container-sm md:grid-cols-2">
      <div className="flex h-full flex-col items-start justify-between gap-fluid-md">
        <div aria-hidden="true" />
        <div className="group/copy flex flex-col items-start gap-fluid-md">
          <Badge variant="outline" className="text-md-medium">
            How It Works
          </Badge>
          <h2 className="heading-lg max-w-[16ch] text-pretty text-forest-500">
            <Link href="/how-it-works" tabIndex={-1}>
              Seven services, one way of working
            </Link>
          </h2>
          <p className="text-md max-w-[34ch] text-forest-300">
            You send the recording. We find the moments, edit them, check every clip and deliver them in batches. See what happens in each step.
          </p>
          <IconButton icon={ArrowRightIcon} label="How It Works" href="/how-it-works" size="md" className={growWithTitle} />
        </div>
        <Button href={viewPricing.href} variant="white">
          <span>{viewPricing.label}</span>
        </Button>
      </div>
      <div className="aspect-540/657 overflow-hidden rounded-md">
        <Media image={heroMedia.style} sizes="(min-width: 1000px) 45vw, 90vw" className="size-full" />
      </div>
    </div>
  </section>
);
