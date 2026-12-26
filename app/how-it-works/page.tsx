import clsx from "clsx";
import { Film, Palette, Scissors, Smartphone, SpellCheck, SwatchBook } from "lucide-react";
import { PageTop } from "@/components/sections/PageTop";
import { ProcessScene } from "@/components/sections/process/scenes";
import { IconPills } from "@/components/ui/IconPills";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Media } from "@/components/ui/Media";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { homeMedia, serviceMedia } from "@/content/media";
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

const batch = [serviceMedia.interview.sample, serviceMedia.podcast.sample, serviceMedia.livestream.sample, serviceMedia.talkingHead.sample];

/** A long recording, and the clips that come out of it */
const OneToMany = () => (
  <div className="pb-[15%]" aria-hidden="true">
    <div className="relative aspect-3/2 rounded-lg">
      <div className="size-full overflow-hidden rounded-lg">
        <Media image={homeMedia.reframe} loading="eager" sizes="(min-width: 1000px) 45vw, 90vw" className="size-full" />
      </div>
      <div className="absolute inset-x-[5%] -bottom-[27%] flex items-end gap-[3%]">
        {batch.map((video, i) => (
          <div
            key={video.src}
            className={clsx("aspect-9/16 min-w-0 flex-1 overflow-hidden rounded-md shadow-[0_14px_40px_rgba(6,25,26,0.3)] ring-3 ring-neutral-300", i % 2 && "-translate-y-[9%]")}
          >
            <InlineVideo video={video} />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default function HowItWorksPage() {
  return (
    <main>
      <PageTop title="You record it and we do the *editing*." color="green" text="One recording goes in, and a batch of finished vertical clips comes back.">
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
                <p className="text-lg mt-1.5 max-w-[48ch] font-normal text-pretty text-forest-300 max-sm:text-[1rem]">{full}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="container-sm my-section">
        <SectionTitle color="gold">What helps us *start*.</SectionTitle>
        <IconPills items={helpful} />
      </section>
    </main>
  );
}
