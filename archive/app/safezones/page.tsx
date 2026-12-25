import { FeatureGrid } from "@/components/sections/FeatureGrid";
import { LogoRail } from "@/components/sections/LogoRail";
import { MediaText } from "@/components/sections/MediaText";
import { Questions } from "@/components/sections/Questions";
import { Button } from "@/components/ui/Button";
import { CursorWord } from "@/components/ui/CursorWord";
import { Media } from "@/components/ui/Media";
import { getImage } from "@/lib/images";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Free Social Media Safe Zones Preview Tool | Slate",
  "Upload a video or image and preview it with safe zone overlays for Instagram, TikTok, LinkedIn, YouTube, and more. Avoid bad crops before you post.",
);

const phones = "1791496436-safe-zones-mint-2000x1667.webp";
const captions = "1791778639-06-captions-platform-safe-zones.webp";

const customers = [
  "atlassian",
  "arsenal",
  "st-louis-cardinals",
  "vanity-fair",
  "nbc-sports",
  "university-of-michigan",
  "los-angeles-kings",
  "cleveland-cavaliers",
  "vail-resorts",
  "coreweave",
  "chicago-white-sox",
  "jd-sports",
];

const Step = ({ alt }: { alt: string }) => <Media image={getImage(captions, { alt })} sizes="(min-width: 700px) 45vw, 90vw" className="size-full" />;
const Picture = ({ name }: { name: string }) => <Media image={getImage(name)} fit="natural" sizes="(min-width: 1000px) 45vw, 90vw" className="w-full" />;

const steps = [
  {
    title: "Upload your video or image",
    text: "Drop in your content, anything from a Reel to a LinkedIn post.",
    media: <Step alt="Step one: upload a video or image" />,
  },
  {
    title: "Select a platform view",
    text: "Preview exactly how it’ll show up on Instagram, TikTok, LinkedIn, and more with native overlays and UI.",
    media: <Step alt="Step two: choose a platform overlay" />,
  },
  {
    title: "Adjust, export, share",
    text: "Make quick tweaks, download mockups, and share for review.",
    media: <Step alt="Step three: export and share the mockup" />,
    isWide: true,
  },
];

const questions = [
  {
    question: "What are social media safe zones?",
    answer:
      "Safe zones are the parts of a vertical video or image that stay visible once a platform lays its own interface on top: the caption, the username, the like and share buttons, the progress bar. Anything outside the safe zone risks being covered or cropped. Each platform’s safe zone is different, and they change.",
  },
  {
    question: "Which platforms does the tool cover?",
    answer: "TikTok, Instagram Stories and Reels, YouTube Shorts, LinkedIn, Snapchat, and more. The overlays are updated as the platforms change their UI.",
  },
  {
    question: "Is the Safe Zones tool really free?",
    answer:
      "Yes. Upload, preview, and export mockups without an account. Safe zones are also built into Slate’s editor, where they’re applied automatically while you create.",
  },
  {
    question: "Can I preview with my caption?",
    answer: "Yes. Add your intended caption to see how the text wraps and where it sits relative to your creative before you post.",
  },
];

export default function SafezonesPage() {
  return (
    <main>
      <Hero />
      <div className="enter-fade">
        <section className="my-fluid-3xl flex flex-col gap-fluid-lg">
          <h2 className="text-lg container-sm mx-auto text-center text-balance text-forest-500 max-sm:max-w-[28ch] sm:max-w-[48ch]">
            300+ enterprise social teams use Slate to power their content creation
          </h2>
          <LogoRail ids={customers} />
        </section>
        <MediaText title="Avoid bad crops and awkward overlays on social media" media={<Picture name={captions} />} mediaSide="right">
          <p>
            Social platforms constantly shift their UI. If you’re not checking safe zones, you risk hiding faces, cutting off captions or text, and breaking
            your creative. This tool helps you:
          </p>
          <ul>
            <li>Catch crop issues before you publish</li>
            <li>Align content with platform-specific layouts</li>
            <li>Save time and avoid manual rework</li>
            <li>Make your designers and execs happy with cleaner mockups</li>
          </ul>
        </MediaText>
        <MediaText
          title="See exactly how content will appear on Instagram, TikTok, YouTube, LinkedIn, and more"
          media={<Picture name={phones} />}
          mediaSide="left"
        >
          <p>
            Choose from real platform overlays: TikTok, Instagram Stories, Reels, Shorts, LinkedIn posts, Snap, and more. Our tool updates as the platforms do,
            so you’re never guessing what your audience will see.
          </p>
          <p>Include your intended caption for an even more complete preview of how your post will look once live.</p>
        </MediaText>
        <MediaText title="Export complete previews in seconds" media={<Picture name={captions} />} mediaSide="right">
          <p>Need to show a boss, teammate, or client how a post will look? Upload, preview, export. Our mockups make collaboration fast and clear.</p>
          <ul>
            <li>Export image mockups for internal review</li>
            <li>Use in decks or approval flows</li>
            <li>Share with stakeholders to avoid surprises</li>
          </ul>
        </MediaText>
        <MediaText title="Made by Slate, the content creation platform for brand social teams" media={<Picture name={phones} />} mediaSide="left">
          <p>
            This tool is just one of the many ways Slate helps brands create better content. Our complete platform powers on-brand, ready-to-post social content
            for teams at the NFL, Amazon, Atlassian and more.
          </p>
        </MediaText>
        <FeatureGrid title="How the Safe Zones free tool works" features={steps} />
        <Questions title="Safe zones, answered" items={questions} />
      </div>
    </main>
  );
}

const Hero = () => (
  <div className="container-sm pt-safe-header">
    <div className="mb-fluid-xl grid grid-cols-14 gap-gutter gap-y-fluid-xl overflow-hidden">
      <div className="order-1 col-span-full flex flex-col items-start gap-fluid-md md:order-2 md:col-span-7 md:col-start-9 md:mt-fluid-md">
        <CursorWord from="end" playOnVisible className="enter-fade">
          <h1 className="heading-2xl text-pretty text-forest-500">
            <strong>Free</strong> Social Media Safe Zones Preview Tool.
          </h1>
        </CursorWord>
        <p className="enter-fade text-lg max-w-[40ch] text-pretty text-forest-300">
          Upload your video or image to instantly see how it will appear on Instagram, TikTok, LinkedIn, YouTube, and more with native overlays, crop zones, and
          UI elements.
        </p>
        <Button href="https://safe-zone-tool.slateteams.com/" className="enter-pop motion-safe:delay-200" target="_blank" rel="noopener">
          <span>Upload Your Media</span>
        </Button>
      </div>
      <div className="order-2 col-span-full md:order-1 md:col-span-7">
        <div className="overflow-hidden rounded-md bg-neutral-300">
          <div className="enter-fade size-full">
            <Media image={getImage(phones)} fit="natural" loading="eager" sizes="(min-width: 1000px) 50vw, 100vw" className="block w-full" />
          </div>
        </div>
      </div>
    </div>
  </div>
);
