import { Ban, Bookmark, FileVideo, Search, Users } from "lucide-react";
import { PageTop } from "@/components/sections/PageTop";
import { IconPills } from "@/components/ui/IconPills";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { recordingToClips } from "@/content/media";
import { steps } from "@/content/process";
import { pageMetadata } from "@/lib/metadata";
import type { Icon } from "@/lib/page-content";

export const metadata = pageMetadata(
  "How We Work",
  "Send ClipBomber a long recording. Our team finds the moments worth posting, cuts them into short vertical clips and delivers them in batches.",
);

const helpful: [Icon, string][] = [
  [FileVideo, "Original video files"],
  [Search, "Topics to look for"],
  [Bookmark, "Moments you remember"],
  [Ban, "Parts to leave out"],
  [Users, "Who watches your videos"],
];

export default function HowItWorksPage() {
  return (
    <main>
      <PageTop
        title="You record it and we *clip* it."
        text="We find the best moments in your long videos and cut each one out as a short vertical clip."
        video={recordingToClips}
      />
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
