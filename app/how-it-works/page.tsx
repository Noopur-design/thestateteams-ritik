import clsx from "clsx";
import { Film, Palette, Scissors, Smartphone, SpellCheck, SwatchBook } from "lucide-react";
import { PageTop } from "@/components/sections/PageTop";
import { ProcessScene } from "@/components/sections/process/scenes";
import { Questions } from "@/components/sections/Questions";
import { IconPills } from "@/components/ui/IconPills";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { faq } from "@/content/faq";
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

const batch = [serviceMedia.interview.sample, serviceMedia.podcast.sample, serviceMedia.livestream.sample, serviceMedia.educational.sample];

/** A long recording, and the clips that come out of it */
const OneToMany = () => (
  <div className="pb-[15%]" aria-hidden="true">
    <div className="relative aspect-3/2 rounded-lg">
      <div className="size-full overflow-hidden rounded-lg">
        <InlineVideo video={homeMedia.splitter} />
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
        <ol className="flex list-none flex-col gap-fluid-xl p-0">
          {steps.map(({ scene, title, text, details }, i) => (
            <li key={scene} className="grid items-center gap-x-fluid-xl gap-y-fluid-sm sm:grid-cols-2">
              <div className={clsx("aspect-6/5 overflow-hidden rounded-lg", i % 2 && "sm:order-2")}>
                <ProcessScene name={scene} />
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="heading-title max-w-[12ch] text-balance">{title}</h3>
                <p className="heading-xs max-w-[36ch] text-pretty">{text}</p>
                <p className="text-lg max-w-[42ch] font-normal text-pretty text-forest-300">{details}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="container-sm my-section">
        <SectionTitle color="gold">Send these *along*.</SectionTitle>
        <IconPills items={helpful} />
      </section>
      <Questions title="Before you *ask*." color="aqua" items={faq} />
    </main>
  );
}
