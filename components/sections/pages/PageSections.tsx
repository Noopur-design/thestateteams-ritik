import { FeatureGrid } from "@/components/sections/FeatureGrid";
import { MakeItTogether } from "@/components/sections/make-it-together/MakeItTogether";
import { MediaText } from "@/components/sections/MediaText";
import { Questions } from "@/components/sections/Questions";
import { CarouselButton, TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { requestDemo } from "@/content/links";
import { paragraphs, type Feature, type Section } from "@/lib/page-content";
import { defaultTestimonials } from "@/lib/testimonials";
import { Abilities } from "./Abilities";
import { CustomerStory } from "./CustomerStory";
import { LogosWithTitle } from "./LogosWithTitle";
import { Picture } from "./Picture";

const collaboration = ["Timestamped video feedback", "Frame-level comments", "Real-time project comments", "External review links", "Project status updates"];

/** The sections of a product or solution page, from its file in content/ */
export const PageSections = ({ sections }: { sections: Section[] }) => sections.map((section, i) => <SectionView key={i} section={section} />);

function SectionView({ section }: { section: Section }) {
  switch (section.type) {
    case "features":
      return <FeatureGrid title={section.title} ratio={section.ratio} features={section.items.map(toCard)} />;
    case "abilities":
      return <Abilities title={section.title} items={section.items} />;
    case "mediaText": {
      const { title, eyebrow, mediaSide, button, video, text } = section;
      return (
        <MediaText
          title={title}
          eyebrow={eyebrow}
          mediaSide={mediaSide}
          mediaRatio={video && `${video.width} / ${video.height}`}
          media={<Picture {...section} fit="natural" />}
          button={button}
        >
          {paragraphs(text).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </MediaText>
      );
    }
    case "testimonials":
      return (
        <TestimonialsCarousel
          ids={section.ids ?? defaultTestimonials}
          contained
          header={section.button && <CarouselButton href={section.button.href}>{section.button.label}</CarouselButton>}
        />
      );
    case "makeItTogether":
      return <MakeItTogether text={section.text} button={requestDemo} points={collaboration} />;
    case "questions":
      return (
        <Questions
          title={section.title}
          items={section.items.map(({ question, answer }) => ({
            question,
            answer: typeof answer === "string" ? answer : answer.map((paragraph) => <p key={paragraph}>{paragraph}</p>),
          }))}
        />
      );
    case "video":
      return (
        <div className="container-sm my-fluid-xl">
          <div className="overflow-hidden rounded-lg">
            <VideoPlayer video={section.video} />
          </div>
        </div>
      );
    case "customerStory":
      return <CustomerStory slug={section.slug} />;
    case "logos":
      return <LogosWithTitle title={section.title} ids={section.ids} />;
  }
}

const toCard = ({ title, text, button, badge, isDark, isWide, ...media }: Feature) => ({
  title,
  text,
  isDark,
  isWide,
  media: <Picture {...media} />,
  footer: button ? (
    <Button href={button.href} variant={isDark ? "white" : "forest"}>
      <span>{button.label}</span>
    </Button>
  ) : (
    badge && (
      <Badge variant="outline" className="text-md-medium">
        {badge}
      </Badge>
    )
  ),
});
