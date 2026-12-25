import clsx from "clsx";
import {
  Clock,
  Dumbbell,
  Globe,
  GraduationCap,
  HeartPulse,
  Laptop,
  PiggyBank,
  Sparkles,
  TreePalm,
  TrendingUp,
  Users,
  Utensils,
} from "lucide-react";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { Media } from "@/components/ui/Media";
import { SplitLines } from "@/components/ui/SplitLines";
import { getImage } from "@/lib/images";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Careers | Slate",
  "Work here, from anywhere. Join Slate and help creative teams create, collaborate, and manage content.",
);

const values = [
  {
    title: "People first",
    text: "We prioritize people and their well-being, and we go the extra mile for teammates and customers alike.",
    image: "1791778287-1-our-values-people-first.webp",
  },
  {
    title: "Embrace the adventure",
    text: "We take on hard problems, thrive in change, and push boundaries to grow.",
    image: "1791778287-2-our-values-embrace-the-adventure.webp",
  },
  {
    title: "Relentless innovation",
    text: "We think big and chart our own path. The only limit is our imagination.",
    image: "1791778287-3-our-values-relentless-innovation.webp",
  },
  {
    title: "Own it",
    text: "Celebrate your wins. Own your failures. Either way, it’s yours.",
    image: "1791778287-4-our-values-own-it.webp",
  },
  {
    title: "Be nimble",
    text: "Swift decisions and action over perfection. When we see a need, we jump in.",
    image: "1791778287-5-our-values-be-nimble.webp",
    isWide: true,
  },
];

const perks = [
  { Icon: Globe, text: "Fully remote, with teammates across the US, Canada, the UK, and Europe" },
  { Icon: Clock, text: "Flexible work hours" },
  { Icon: TreePalm, text: "Unlimited vacation and sick time, plus all paid national holidays in your country" },
  { Icon: HeartPulse, text: "Health insurance coverage toward your premium, wherever you’re based" },
  { Icon: Dumbbell, text: "Health and wellness stipend, up to $200 a month" },
  { Icon: TrendingUp, text: "Equity, with refreshers tied to vesting milestones, promotions, and performance" },
  { Icon: Laptop, text: "Company laptop, plus a home office budget or a monthly co-working budget" },
  { Icon: GraduationCap, text: "Professional learning and development stipend" },
  { Icon: Sparkles, text: "Claude subscription with very generous token limits" },
  { Icon: PiggyBank, text: "401(k) plan for US team members" },
  { Icon: Utensils, text: "Lunch on us your first week, and meals covered whenever Slaters meet up in person" },
  { Icon: Users, text: "Annual team offsite, a Culture Committee, and Donut chats to meet people across the company" },
];

export default function CareersPage() {
  return (
    <main>
      <div className="container-sm enter-fade-up pt-safe-header">
        <Hero />
      </div>
      <div className="enter-fade-up mb-fluid-3xl" style={{ "--enter-delay": "0.2s" } as CSSProperties}>
        <Intro />
        <Values />
        <Perks />
        <div id="open-positions" className="pointer-events-none relative h-0 w-full scroll-mt-(--spacing-safe-header) overflow-visible" aria-hidden="true" />
        <OpenPositions />
      </div>
    </main>
  );
}

const Hero = () => (
  <div className="surface relative mb-fluid-xl bg-[#F5D451] py-fluid-xl md:py-fluid-2xl">
    <header className="grid grid-cols-2 items-end gap-x-gutter">
      <SplitLines className="order-2 col-span-full md:order-1">
        <h1 className="heading-2xl max-w-[16ch] text-balance text-forest-500">Work Here, From Anywhere</h1>
      </SplitLines>
      <div className="order-3 col-span-full mt-fluid-2xl flex flex-col items-start gap-fluid-sm md:col-span-1 md:col-start-2">
        <p className="enter-fade text-lg max-w-[52ch] text-pretty text-forest-500">
          We&apos;re building the creative home for brands: an AI-first platform where social teams create, collaborate, and manage their entire content workflow.
          Sound interesting? Check out the open roles below.
        </p>
        <Button href="#open-positions" className="enter-pop">
          See open positions
        </Button>
      </div>
      <div className="order-4 col-span-full mt-fluid-2xl">
        <Media
          image={getImage("1789750095-94483-c348d1.webp", { alt: "Slate team posing outdoors" })}
          fit="natural"
          loading="eager"
          className="block w-full overflow-hidden rounded-md bg-neutral-300"
        />
      </div>
    </header>
  </div>
);

const Intro = () => (
  <div className="container-sm my-fluid-xl">
    <div className="surface white enter-fade-up py-fluid-xl">
      <div className="wysiwyg wysiwyg-xl slate-wysiwyg st-columns">
        <div className="not-wysiwyg wysiwyg-full my-fluid-lg">
          <p className="heading-lg text-pretty text-forest-500">
            Slate is the creative home for social teams at 400+ brands, from the NFL and Amazon to Atlassian and Kroger. We’re a fully remote team of about 40
            across the US, Canada, the UK, and Europe, building the editor and the AI that social teams actually want to use. If you like shipping fast, owning
            your work, and being around people who care, come build with us.
          </p>
        </div>
        <div className="not-wysiwyg my-fluid-lg">
          <Media
            image={getImage("1791778287-0-intro-image-replace-stock-office-photo.webp")}
            fit="natural"
            className="block w-full overflow-hidden rounded-sm"
          />
        </div>
      </div>
    </div>
  </div>
);

const Values = () => (
  <section className="container-sm my-fluid-xl">
    <div className="surface white py-fluid-2xl max-md:pb-unit-md">
      <h2 className="heading-md mx-auto mb-fluid-xl max-w-[28ch] text-center text-balance text-forest-500">Our values</h2>
      <ul className="grid list-none grid-cols-1 gap-gutter p-0 sm:grid-cols-2">
        {values.map(({ title, text, image, isWide }) => (
          <li
            key={title}
            className={clsx(
              "flex flex-col gap-fluid-sm overflow-hidden rounded-lg bg-neutral-300 text-forest-500 max-md:p-unit-md max-md:pb-fluid-lg md:p-fluid-lg",
              isWide &&
                "sm:col-span-2 sm:grid sm:grid-cols-2 sm:items-start sm:pb-unit-md md:gap-[calc(var(--spacing-fluid-lg)*2+var(--spacing-gutter))]",
            )}
          >
            <div className="aspect-4/3 overflow-hidden rounded-md">
              <Media image={getImage(image)} sizes="(min-width: 700px) 50vw, 100vw" className="size-full" />
            </div>
            <div className={clsx("flex flex-1 flex-col gap-fluid-xs", isWide && "md:pt-fluid-sm")}>
              <h3 className="heading-sm font-semibold text-pretty">{title}</h3>
              <p className="text-lg text-pretty text-forest-300">{text}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-fluid-xl flex justify-center">
        <Button href="#open-positions">See open positions</Button>
      </div>
    </div>
  </section>
);

const Perks = () => (
  <section className="container-sm my-fluid-xl">
    <div className="surface white py-fluid-2xl max-md:pb-unit-md">
      <h2 className="heading-md mb-fluid-xl text-center text-pretty">Perks and benefits</h2>
      <ul className="grid list-none grid-cols-1 gap-gutter p-0 sm:grid-cols-2 md:grid-cols-3">
        {perks.map(({ Icon, text }) => (
          <li
            key={text}
            className="flex flex-col justify-between gap-fluid-lg rounded-lg bg-neutral-300 px-fluid-sm pt-fluid-sm pb-fluid-md max-sm:gap-fluid-xl sm:aspect-353/292 2xl:aspect-353/222"
          >
            <div className="flex size-15 items-center justify-center overflow-hidden rounded-md bg-neutral-500">
              <Icon className="size-[1.4875rem] text-forest-500" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="text-lg text-pretty">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

const OpenPositions = () => (
  <section className="container-sm my-fluid-3xl">
    <div className="grid grid-cols-1 items-start gap-fluid-2xl md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-gutter">
      <div className="flex flex-col items-start gap-fluid-md">
        <h2 className="heading-md max-w-[16ch] text-pretty text-forest-500">Open Positions</h2>
        <p className="text-lg max-w-[36ch] text-pretty text-forest-300">
          No open position for you? If you resonate with our mission and think your profile would be a great fit, just reach out.
        </p>
        <Button href="/get-in-touch">
          <span>Contact Us</span>
        </Button>
      </div>
      <p className="text-lg rounded-md bg-white pr-7.5 text-pretty text-forest-300 max-md:p-unit-md md:p-fluid-sm">
        No open positions right now. Check back soon, or reach out anyway.
      </p>
    </div>
  </section>
);
