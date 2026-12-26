import clsx from "clsx";
import { Film, Palette, Scissors, Smartphone, SpellCheck, SwatchBook } from "lucide-react";
import { Fragment } from "react";
import { PageTop } from "@/components/sections/PageTop";
import { ProcessScene } from "@/components/sections/process/scenes";
import { IconPills } from "@/components/ui/IconPills";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Media } from "@/components/ui/Media";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { podcastMoments, serviceMedia } from "@/content/media";
import { steps } from "@/content/process";
import { pageMetadata } from "@/lib/metadata";
import type { Icon } from "@/lib/page-content";

export const metadata = pageMetadata(
  "How We Work",
  "How we turn a long recording into short-form clips: you tell us what you need, we pick the moments, edit every clip and deliver them in scheduled batches.",
);

const helpful: [Icon, string][] = [
  [Film, "Original files"],
  [Smartphone, "Your platforms"],
  [SwatchBook, "A style you like"],
  [Palette, "Fonts, colors, logo"],
  [SpellCheck, "Names to spell right"],
  [Scissors, "Lines to leave out"],
];

/** Several clips that come out of one recording. The second one plays. */
const OneToMany = () => (
  <div className="flex items-center gap-[2.5%] rounded-lg bg-cyan px-[4%] py-[9%]" aria-hidden="true">
    {podcastMoments.map((image, i) => (
      <Fragment key={image.src}>
        <div className={clsx("aspect-9/16 min-w-0 flex-1 overflow-hidden rounded-md shadow-[0_14px_40px_rgba(21,20,47,0.25)]", i % 2 ? "-translate-y-[4%]" : "translate-y-[4%]")}>
          <Media image={image} loading="eager" sizes="(min-width: 700px) 12vw, 25vw" className="size-full" />
        </div>
        {i === 0 && (
          <div className="aspect-9/16 min-w-0 flex-1 -translate-y-[4%] overflow-hidden rounded-md shadow-[0_14px_40px_rgba(21,20,47,0.25)]">
            <InlineVideo video={serviceMedia.podcast.sample} />
          </div>
        )}
      </Fragment>
    ))}
  </div>
);

export default function HowItWorksPage() {
  return (
    <main>
      <PageTop title="You record it and we do the *editing*." color="coral" text="One recording goes in, and a batch of finished vertical clips comes back.">
        <OneToMany />
      </PageTop>
      <section className="container-sm my-section">
        <h2 className="sr-only">The four steps</h2>
        <ol className="grid list-none gap-x-gutter gap-y-fluid-lg p-0 sm:grid-cols-2">
          {steps.map(({ scene, title, full }) => (
            // On phones a small picture next to the text, from tablets on a large one above it
            <li key={scene} className="max-sm:grid max-sm:grid-cols-[2fr_3fr] max-sm:items-center max-sm:gap-x-4">
              <div className="aspect-square overflow-hidden rounded-lg max-sm:rounded-[20px] sm:aspect-3/2">
                <ProcessScene name={scene} />
              </div>
              <div>
                <h3 className="heading-md mt-4 leading-tight max-sm:mt-0 max-sm:text-[1.375rem]">{title}</h3>
                <p className="text-lg mt-1.5 max-w-[48ch] font-normal text-pretty text-ink-300 max-sm:text-[1rem]">{full}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="container-sm my-section">
        <SectionTitle color="cyan">What helps us *start*.</SectionTitle>
        <IconPills items={helpful} />
      </section>
    </main>
  );
}
