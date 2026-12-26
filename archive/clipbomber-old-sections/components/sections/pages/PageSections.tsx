import { FeatureGrid } from "@/components/sections/FeatureGrid";
import { MediaText } from "@/components/sections/MediaText";
import { Questions } from "@/components/sections/Questions";
import { Button } from "@/components/ui/Button";
import { paragraphs, type Feature, type Section } from "@/lib/page-content";
import { Abilities } from "./Abilities";
import { ClipTile } from "./ClipTile";
import { Picture } from "./Picture";

/** The sections of a page, as described in content/ */
export const PageSections = ({ sections }: { sections: Section[] }) => sections.map((section, i) => <SectionView key={i} section={section} />);

function SectionView({ section }: { section: Section }) {
  switch (section.type) {
    case "features":
      return <FeatureGrid title={section.title} ratio={section.ratio} features={section.items.map(toCard)} />;
    case "abilities":
      return <Abilities title={section.title} items={section.items} />;
    case "mediaText": {
      const { title, eyebrow, mediaSide, button, image, video, tile, text } = section;
      const isTile = video && tile;
      return (
        <MediaText
          title={title}
          eyebrow={eyebrow}
          mediaSide={mediaSide}
          mediaRatio={isTile ? "1 / 1" : video && `${video.width} / ${video.height}`}
          media={isTile ? <ClipTile video={video} color={tile} /> : <Picture image={image} video={video} fit="natural" />}
          button={button}
        >
          {paragraphs(text).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </MediaText>
      );
    }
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
  }
}

const toCard = ({ title, text, button, isDark, isWide, ...media }: Feature) => ({
  title,
  text,
  isDark,
  isWide,
  media: <Picture {...media} />,
  footer: button && (
    <Button href={button.href} variant={isDark ? "white" : "forest"}>
      <span>{button.label}</span>
    </Button>
  ),
});
