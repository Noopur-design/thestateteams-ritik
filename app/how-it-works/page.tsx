import { Film, Palette, Scissors, Smartphone, SpellCheck, SwatchBook } from "lucide-react";
import { PageTop } from "@/components/sections/PageTop";
import { IconPills } from "@/components/ui/IconPills";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { serviceMedia } from "@/content/media";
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

export default function HowItWorksPage() {
  return (
    <main>
      <PageTop title="You record it and we do the *editing*." text="One recording goes in, and a batch of finished vertical clips comes back." video={serviceMedia.podcast} />
      <section className="container-sm my-section">
        <h2 className="sr-only">The four steps</h2>
        <ol className="list-none p-0">
          {steps.map(({ title, full }) => (
            <li key={title} className="grid gap-x-fluid-xl gap-y-2 border-t border-ink-500/15 py-fluid-md last:border-b md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-baseline">
              <h3 className="heading-lg text-balance">{title}</h3>
              <p className="heading-xs max-w-[52ch] text-pretty text-ink-300">{full}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="container-sm my-section">
        <SectionTitle>What helps us *start*.</SectionTitle>
        <IconPills items={helpful} />
      </section>
    </main>
  );
}
