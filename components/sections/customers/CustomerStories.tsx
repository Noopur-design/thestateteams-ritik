import { ArrowRightIcon } from "@/components/icons/arrows";
import { Badge } from "@/components/ui/Badge";
import { IconButton } from "@/components/ui/IconButton";
import { Link } from "@/components/ui/Link";
import { Media } from "@/components/ui/Media";
import { getImage } from "@/lib/images";
import { articleIds } from "./article-ids";
import { ArticlesCarousel } from "./ArticlesCarousel";

const stories = [
  {
    slug: "sierra-nevada-crafting-content-as-fresh-as-their-beer-with-slate",
    title: "Sierra Nevada 10x'd their Paid and Organic output",
    text: "With Slate, Sierra Nevada increased Story reach by 501% year-over-year and delivered real-time, branded content without design delays.",
    image: "1792973830-sierra-back.webp",
    customer: { name: "Sierra Nevada Brewing Co.", logo: "1791907646-c8dzccl1awzdtzgnpppptqfwa.webp", alt: "Sierra Nevada" },
  },
  {
    slug: "how-front-office-sports-was-first-to-post-the-knicks-return",
    title: "How Front Office Sports Was First to Post the Knicks’ Return",
    text: "Front Office Sports shot and edited the Knicks’ return to New York on a phone with Slate, going from raw footage to a published, on-brand video in minutes and posting first.",
    image: "1793345270-fos-back.webp",
    customer: { name: "Front Office Sports", industry: "Media", logo: "1793115897-front-office-sports.webp", alt: "Front Office Sports logo" },
  },
  {
    slug: "burtons-shortcut-to-faster-smoother-social-content",
    title: "Burton’s Shortcut to Faster, Smoother Social Content",
    text: "Burton’s social team now edits, captions, and publishes videos in-house, saving time and scaling output with Slate.",
    image: "1792973620-burton-back.webp",
    customer: { name: "Burton", industry: "Consumer Brands", logo: "1788212039-burton.svg", alt: "Burton" },
  },
  {
    slug: "slate-helped-the-australian-open-supercharge-its-sponsored-content",
    title: "Australian Open Supercharging Sponsored Content With Slate",
    text: "Tennis Australia used Slate to streamline content creation and saw a significant boost in Story impressions during the Australian Open.",
    image: "1792974279-ao-back.webp",
    customer: { name: "Australian Open", logo: "1791907802-dwumx09fmsbsarr1roqmfriq1k.webp", alt: "Australian Open" },
  },
];

type Story = (typeof stories)[number];

/** Articles about customers, one at a time */
export const CustomerStories = () => (
  <ArticlesCarousel count={stories.length}>
    {stories.map((story, i) => (
      <StorySlide key={story.slug} index={i} {...story} />
    ))}
  </ArticlesCarousel>
);

function StorySlide({ index, slug, title, text, image, customer }: Story & { index: number }) {
  const href = `/resources/${slug}`;
  const ids = articleIds(index);
  return (
    <article id={ids.panel} role="tabpanel" aria-labelledby={ids.tab} className="c-articles-carousel_slide">
      {/* The space above and below keeps the text clear of the progress bars */}
      <div className="group/copy order-2 flex flex-1 flex-col items-start gap-fluid-md md:order-none md:h-full md:flex-none md:justify-center md:pt-[calc(var(--spacing-fluid-md)+--spacing(6))] md:pb-fluid-md">
        <Badge variant="outline" className="text-md-medium">
          Customer Stories
        </Badge>
        <h2 className="max-md:heading-md md:heading-lg max-w-[16ch] text-pretty text-forest-500">
          <Link href={href}>{title}</Link>
        </h2>
        <p className="text-md max-w-[30ch] text-pretty text-forest-300">{text}</p>
        <IconButton
          icon={ArrowRightIcon}
          label={title}
          href={href}
          size="md"
          className="max-md:mt-auto md:[@media(hover:hover)]:group-has-[h2_a:hover]/copy:before:scale-107 md:[@media(hover:hover)]:group-has-[h2_a:hover]/copy:after:scale-107 md:[@media(hover:hover)]:group-has-[h2_a:hover]/copy:after:opacity-100 md:[@media(hover:hover)]:group-has-[h2_a:focus-visible]/copy:before:scale-107 md:[@media(hover:hover)]:group-has-[h2_a:focus-visible]/copy:after:scale-107 md:[@media(hover:hover)]:group-has-[h2_a:focus-visible]/copy:after:opacity-100"
        />
      </div>
      <div className="relative order-1 overflow-hidden rounded-md bg-neutral-300 md:order-none">
        <Link href={href} className="block" tabIndex={-1} aria-label={title}>
          <Media image={getImage(image)} sizes="(min-width: 1000px) 42vw, 80vw" className="w-full" />
        </Link>
        <CustomerTile {...customer} />
      </div>
    </article>
  );
}

const CustomerTile = ({ name, industry, logo, alt }: Story["customer"]) => (
  <div className="pointer-events-none absolute inset-x-fluid-sm bottom-fluid-sm z-1 inline-flex max-w-96 items-center gap-4 rounded-md bg-white p-4 max-md:gap-2.5 max-md:p-fluid-sm">
    <div className="size-17 shrink-0 overflow-hidden rounded-sm bg-neutral-300 max-md:size-10">
      <Media image={getImage(logo, { alt })} sizes="68px" className="size-full" imageClassName="object-contain!" />
    </div>
    <div className="flex min-w-0 flex-col gap-0.5">
      <p className="text-md-medium truncate text-forest-500">{name}</p>
      {industry && <p className="text-sm truncate font-normal text-forest-300">{industry}</p>}
    </div>
  </div>
);
