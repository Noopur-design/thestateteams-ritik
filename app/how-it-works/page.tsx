import { Ban, Bookmark, FileVideo, Search, Users } from "lucide-react";
import { PageTop } from "@/components/sections/PageTop";
import { Questions } from "@/components/sections/Questions";
import { IconPills } from "@/components/ui/IconPills";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { StepList } from "@/components/ui/StepList";
import { sendingQuestions } from "@/content/faq";
import { recordingToClips } from "@/content/media";
import { steps } from "@/content/process";
import { pageMetadata } from "@/lib/metadata";
import type { Icon } from "@/lib/page-content";

export const metadata = pageMetadata(
  "/how-it-works",
  "How Our Video Clipping Works",
  "You send a long recording, we find the moments and cut the clips, and you get them in batches. See the four steps and what to send us first.",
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
        <StepList items={steps.map(({ title, full }) => ({ title, text: full }))} />
      </section>
      <section className="container-sm my-section">
        <SectionTitle>What helps us *start*.</SectionTitle>
        <IconPills items={helpful} />
      </section>
      <Questions title="Before you *send* it." items={sendingQuestions} />
    </main>
  );
}
