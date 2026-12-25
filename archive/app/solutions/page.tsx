import { ArrowRightIcon } from "@/components/icons/arrows";
import { BrandsHeader } from "@/components/sections/BrandsHeader";
import { ListingCard } from "@/components/sections/pages/ListingCard";
import { ListingHero, Underlined } from "@/components/sections/pages/ListingHero";
import { ListingStack } from "@/components/sections/pages/ListingStack";
import { TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Link } from "@/components/ui/Link";
import { Media } from "@/components/ui/Media";
import { solutions } from "@/content/solutions";
import { growWithTitle } from "@/lib/hover";
import { getImage } from "@/lib/images";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Solutions | Slate", "The AI Content Creation Platform for Social Teams.");

export default function Solutions() {
  return (
    <main>
      <ListingStack>
        <ListingHero name="Solutions">
          From everyday posts to your biggest campaigns, <Underlined>create it</Underlined> all with Slate.
        </ListingHero>
        {solutions.map(({ slug, kind, title, text, icon, image, page }) => (
          <ListingCard
            key={slug}
            href={`/solutions/${slug}`}
            eyebrow={kind === "industry" ? "Industry" : "Use Case"}
            title={title}
            text={text}
            icon={icon}
            image={image}
            video={image ? undefined : page.hero.video}
            ratio="4 / 3"
          />
        ))}
      </ListingStack>
      <TestimonialsCarousel ids={["angela-leaf", "sarah-morse", "chas-truslow", "adena-jones"]} header={<BrandsHeader />} />
      <CustomerStories />
    </main>
  );
}

const CustomerStories = () => (
  <section className="container-sm my-fluid-xl">
    <div className="grid grid-cols-1 items-center gap-x-gutter gap-y-fluid-2xl overflow-hidden rounded-lg bg-neutral-500 p-container-sm md:grid-cols-2">
      <div className="flex h-full flex-col items-start justify-between gap-fluid-md">
        <div aria-hidden="true" />
        <div className="group/copy flex flex-col items-start gap-fluid-md">
          <Badge variant="outline" className="text-md-medium">
            Customer Stories
          </Badge>
          <h2 className="heading-lg max-w-[16ch] text-pretty text-forest-500">
            <Link href="/resources/category/customer-stories" tabIndex={-1}>
              A powerful solution for social teams
            </Link>
          </h2>
          <p className="text-md max-w-[30ch] text-forest-300">
            Learn how real social teams use Slate to create better content, move faster, and stay on brand through real stories, workflows, and results.
          </p>
          <IconButton icon={ArrowRightIcon} label="Customer Stories" href="/resources/category/customer-stories" size="md" className={growWithTitle} />
        </div>
        <Button href="/resources" variant="white">
          <span>All Resources</span>
        </Button>
      </div>
      <div className="aspect-540/657 overflow-hidden rounded-md">
        <Media image={getImage("1787777778-06777d78ae65b940810101c9bd370e1ab14fa4f5.webp")} sizes="(min-width: 1000px) 45vw, 90vw" className="size-full" />
      </div>
    </div>
  </section>
);
