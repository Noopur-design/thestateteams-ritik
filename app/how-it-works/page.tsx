import { Film, Palette, Scissors, Smartphone, SpellCheck, WandSparkles } from "lucide-react";
import { EditingStyles } from "@/components/sections/EditingStyles";
import { MakeItTogether } from "@/components/sections/make-it-together/MakeItTogether";
import { PageHero } from "@/components/sections/pages/PageHero";
import { PageSections } from "@/components/sections/pages/PageSections";
import { faq } from "@/content/faq";
import { getStarted } from "@/content/links";
import { homeMedia } from "@/content/media";
import { steps } from "@/content/process";
import { pageMetadata } from "@/lib/metadata";
import type { Section } from "@/lib/page-content";

export const metadata = pageMetadata(
  "How Our Video Clipping Process Works",
  "How we turn a long recording into short-form clips, in four steps: you upload, we find the moments, produce the clips, then check and deliver them.",
);

const stepSections = steps.map(({ label, title, text, details, image }, i): Section => ({
  type: "mediaText",
  eyebrow: label,
  title,
  text: [text, details],
  image,
  mediaSide: i % 2 ? "left" : "right",
}));

/** The questions from content/faq.ts that are about the process */
const topics = [
  "How does AI-powered clipping work?",
  "Can I request a specific editing style?",
  "How does the delivery process work?",
  "Are revisions included?",
];

const more: Section[] = [
  {
    type: "abilities",
    title: "What helps us get it right",
    items: [
      { icon: Film, text: "Your recordings, in the best quality you have" },
      { icon: Smartphone, text: "The platforms you publish on" },
      { icon: WandSparkles, text: "The editing style you want to start from" },
      { icon: Palette, text: "Your fonts, colors and logo" },
      { icon: SpellCheck, text: "Names and terms we should spell right" },
      { icon: Scissors, text: "Topics or lines to leave out" },
    ],
  },
  { type: "questions", title: "Questions about the process", items: faq.filter(({ question }) => topics.includes(question)) },
];

export default function HowItWorksPage() {
  return (
    <main>
      <PageHero
        name="How It Works"
        hero={{
          title: "One recording in. A batch of clips out.",
          intro:
            "You record, and we take it from there. We look for the moments worth sharing, turn them into short videos and check every one before it reaches you.",
          video: homeMedia.oneVideo,
        }}
        ratio="16 / 9"
      />
      <PageSections sections={stepSections} />
      <MakeItTogether
        text="Your team and ours work on the same batch. Collect everyone’s comments, send them once, and we take care of the rest."
        button={getStarted}
        points={[
          "Technical checks on every clip",
          "Quality review before delivery",
          "One consolidated revision round",
          "Scheduled batch delivery",
          "One central place for every batch",
          "One team for the whole workflow",
        ]}
      />
      <EditingStyles />
      <PageSections sections={more} />
    </main>
  );
}
