import type { ReactNode } from "react";
import { CarouselHeader } from "@/components/sections/CarouselHeader";
import { ImageLoop } from "@/components/sections/events/ImageLoop";
import { ReplayList } from "@/components/sections/events/ReplayList";
import { SpeakerCarousel } from "@/components/sections/events/SpeakerCarousel";
import { TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { ArrowRightIcon } from "@/components/icons/arrows";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Form } from "@/components/ui/form/Form";
import { PersonFields, TextArea } from "@/components/ui/form/fields";
import { IconButton } from "@/components/ui/IconButton";
import { Link } from "@/components/ui/Link";
import { Media } from "@/components/ui/Media";
import { Pop, PopTitle, Words } from "@/components/ui/PopTitle";
import { getImage } from "@/lib/images";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Events | Slate", "The AI Content Creation Platform for Social Teams.");

const newTab = { target: "_blank", rel: "noopener" };

const panelists = [
  "1789765450-1c188-9fa967.webp",
  "1789765513-f784e-b44000.webp",
  "1789765504-98977-40a6f9.webp",
  "1789765495-05025-b7cee8.webp",
  "1789765485-55d92-6ceea6.webp",
  "1789765477-07708-5e6757.webp",
  "1789765468-695fa-ea3bb5.webp",
];

const replays = [
  {
    title: 'On Cultivating "Taste"',
    image: getImage("1793391322-purple-webinar-portrait-banner-eca130.webp"),
    link: { label: "watch it here", href: "https://watch.getcontrast.io/register/slate-the-social-social-club-on-cultivating-taste" },
  },
  { title: "Boring Social", image: getImage("1793392009-bright-blue-tech-team-portraits-55a704.webp") },
  ...[
    ["Out of office: A marketer's guide to summer social strategy", "1789766094-4k1khka9nzkthwyqmdgsbzam-cd4df7.webp", "8aSwpE7uXDU"],
    ["Content Power Hour: Chicago White Sox", "1789766102-l7praokmpjvucpumhcy4nhd1a1q-54d0ce.webp", "nekp7XlALU8"],
    ["Playing the Game of LinkedIn", "1789766111-2a3rcljrf5gkerok6uwn9k6zr4-1a18cc.webp", "foCGhlLvDyg"],
    ["Social Media Manager? More like Media Mogul!", "1789766121-uymlsmrr0tixlnmlbyphm3m9qk-b32b59.webp", "llh3cqMOqPU"],
    ["Content Power Hour: Sierra Nevada Brewery", "1789766129-f4yi5p8ettnpiupwaw26qtpy4a0-0dae3e.webp", "W8cNS03aXn0"],
    ["Content Power Hour: Detroit Pistons", "1789766134-umwlfgyxoctqxykvhlggh1ehlig-89ab89.webp", "bHtC8HvHp48"],
  ].map(([title, image, videoId]) => ({
    title,
    image: getImage(image, { alt: title }),
    link: { label: "Watch Now", href: `https://youtu.be/${videoId}`, ...newTab },
  })),
];

export default function EventsPage() {
  return (
    <main>
      <div className="container-sm enter-fade-up pt-safe-header">
        <Hero />
      </div>
      <div className="enter-fade-up mb-fluid-3xl">
        <NextEvent />
        <section className="container-sm my-fluid-xl">
          <div className="surface py-fluid-2xl">
            <ReplayList replays={replays} />
          </div>
        </section>
        <TestimonialsCarousel
          ids={["isabelle-hasslund", "caela-aout", "melissa-dawson"]}
          className="my-fluid-3xl"
          header={
            <CarouselHeader>
              <h2 className="heading-lg">What people are saying</h2>
            </CarouselHeader>
          }
        />
        <SpeakerCarousel />
        <div id="apply" className="pointer-events-none relative h-0 w-full scroll-mt-(--spacing-safe-header) overflow-visible" aria-hidden="true" />
        <PanelistSignUp />
        <Community />
      </div>
    </main>
  );
}

const Hero = () => (
  <section
    className="surface dark relative mb-fluid-xl overflow-hidden rounded-lg bg-forest-500 py-fluid-2xl md:py-fluid-3xl"
    data-header-theme="primary"
  >
    <div className="container-sm flex flex-col items-center gap-fluid-xl text-center text-white">
      <PopTitle delay={0.6}>
        <h1 className="heading-3xl max-w-[18ch] text-balance">
          <Words>The Social</Words>
          <br />
          <Words>Social</Words>{" "}
          <Pop>
            <ImageLoop images={panelists.map((name) => getImage(name))} />
          </Pop>{" "}
          <Words>Club</Words>
        </h1>
      </PopTitle>
      <p className="heading-xs enter-fade max-w-[34ch] text-balance motion-safe:delay-[0.2s]">
        The Social Social Club is a community for social media marketers to connect, exchange ideas, and learn from one another. Through monthly webinars,
        in-person events, and our Slack community, we&apos;re bringing people together to share what&apos;s working, talk shop, and find their people.
      </p>
      <Button href="#apply" variant="slate" className="enter-pop motion-safe:delay-[0.2s]">
        Apply to be a panelist
      </Button>
    </div>
  </section>
);

/** A grey card with text on the left and a tall picture on the right */
const SplitCard = ({ media, children }: { media: ReactNode; children: ReactNode }) => (
  <section className="container-sm my-fluid-xl">
    <div className="grid grid-cols-1 items-center gap-x-gutter gap-y-fluid-2xl overflow-hidden rounded-lg bg-neutral-500 p-container-sm md:grid-cols-2">
      {children}
      <div className="aspect-540/657 overflow-hidden rounded-md">{media}</div>
    </div>
  </section>
);

const mediaSizes = "(min-width: 1000px) 45vw, 90vw";

function NextEvent() {
  const title = "Rethinking How Social Content Gets Made";
  const link = { href: "https://watch.getcontrast.io/register/slate-content-power-hour-rethinking-how-social-content-gets-made", ...newTab };
  return (
    <SplitCard
      media={
        <Link {...link} className="block size-full" tabIndex={-1} aria-label={title}>
          <Media image={getImage("1793392501-abstract-purple-and-green-speaker-lineup.webp")} sizes={mediaSizes} className="size-full" />
        </Link>
      }
    >
      <div className="group/copy flex flex-col items-start gap-fluid-md">
        <Badge variant="outline" className="text-md-medium">
          November 18 at 12:00 PM ET
        </Badge>
        <h2 className="heading-lg max-w-[16ch] text-pretty text-forest-500">
          <Link {...link} tabIndex={-1}>
            {title}
          </Link>
        </h2>
        <p className="text-md max-w-[30ch] text-forest-300">
          AI is changing how content gets made, but what does that actually mean for social teams? Join us for a special Content Power Hour featuring a
          mystery guest sharing what they&apos;ve been experimenting with, what&apos;s working, and what they&apos;ve learned. Plus, get a first look at
          Slate&apos;s next chapter and how we&apos;re reimagining the editing experience.
        </p>
        <Button
          {...link}
          className="md:[@media(hover:hover)]:group-has-[h2_a:hover]/copy:before:scale-105 md:[@media(hover:hover)]:group-has-[h2_a:hover]/copy:after:scale-x-105 md:[@media(hover:hover)]:group-has-[h2_a:hover]/copy:after:scale-y-105 md:[@media(hover:hover)]:group-has-[h2_a:hover]/copy:after:opacity-100"
        >
          <span>Register</span>
        </Button>
      </div>
    </SplitCard>
  );
}

const PanelistSignUp = () => (
  <section id="panelist" className="container-sm my-fluid-4xl">
    <div className="grid grid-cols-1 gap-fluid-2xl md:grid-cols-2 md:items-start">
      <div className="flex flex-col gap-fluid-md">
        <h2 className="heading-lg text-forest-500">Want to be a panelist?</h2>
        <p className="text-lg max-w-[30ch] text-forest-300">
          Sign-up to host our next social social club event. Add in copy about the event and what will happen at the event.
        </p>
      </div>
      <Form name="panelist" successMessage="Thanks. We received your submission.">
        <PersonFields />
        <TextArea label="Anything Else?" name="message" placeholder="Type here" />
      </Form>
    </div>
  </section>
);

function Community() {
  const link = { href: "https://docs.google.com/forms/d/e/1FAIpQLSeoborOQ2_rIqL9OQ6S1hdriI06_C4uBaVkF3sdBfrR6IUzlg/viewform", ...newTab };
  return (
    <SplitCard media={<Media image={getImage("1789766845-frame-2122653102.webp")} sizes={mediaSizes} className="size-full" />}>
      <div className="flex flex-col items-start gap-fluid-md max-md:py-fluid-md">
        <Badge variant="outline" className="text-md-medium">
          Community
        </Badge>
        <h2 className="heading-lg max-w-[16ch] text-pretty text-forest-500">
          <Link {...link} tabIndex={-1}>
            Join the Slate community
          </Link>
        </h2>
        <p className="text-md max-w-[30ch] text-forest-300">
          Connect with social media pros, swap ideas, share what’s working, and stay in the loop with the Slate community on Slack.
        </p>
        <IconButton icon={ArrowRightIcon} label="Join our Slack" size="md" {...link} />
      </div>
    </SplitCard>
  );
}
