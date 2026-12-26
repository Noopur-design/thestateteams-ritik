import { Ban, Bookmark, FileVideo, Search, Users } from "lucide-react";
import { PageTop } from "@/components/sections/PageTop";
import { Questions } from "@/components/sections/Questions";
import { IconList, type IconItem } from "@/components/ui/IconList";
import { StepList } from "@/components/ui/StepList";
import { withCaption } from "@/components/ui/withCaption";
import { sendingQuestions } from "@/content/faq";
import { recordingToClips } from "@/content/media";
import { steps } from "@/content/process";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/how-it-works",
  "How Our Video Clipping Works",
  "You send a long recording, we find the moments and cut the clips, and you get them in batches. See the four steps and what to send us first.",
);

const helpful: IconItem[] = [
  { icon: FileVideo, title: "The original file", text: "A copy from a messaging app has lost quality." },
  { icon: Search, title: "Topics that matter to you", text: "Tell us what the clips should be about." },
  { icon: Bookmark, title: "Moments you remember", text: "A rough time is enough, for example 42:10." },
  { icon: Ban, title: "Parts to leave out", text: "Names, numbers or jokes that should not be posted." },
  { icon: Users, title: "Who the clips are for", text: "Customers and fans stop for different moments." },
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
        <StepList items={steps.map(({ title, full }) => ({ title, text: full }))} />
      </section>
      <section className="container-sm my-section">
        <div className="grid gap-x-fluid-xl gap-y-fluid-lg rounded-lg bg-ink-500 p-[clamp(1.25rem,4vw,4.5rem)] text-white selection:bg-neutral-300! selection:text-ink-500! md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div className="flex flex-col gap-fluid-sm">
            <h2 className="heading-title text-balance">{withCaption("What to send us *first*.")}</h2>
            <p className="heading-xs max-w-[30ch] text-pretty text-ink-200">Once we agree on the plan, the original file is all we need. The rest helps us pick better moments.</p>
          </div>
          <IconList items={helpful} itemClassName="border-t border-white/15 py-fluid-sm first:border-t-0 first:pt-0 last:pb-0" />
        </div>
      </section>
      <Questions title="Before you *send* it." items={sendingQuestions} />
    </main>
  );
}
