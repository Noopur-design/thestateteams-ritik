import { FeatureGrid } from "@/components/sections/FeatureGrid";
import { MakeItTogether } from "@/components/sections/make-it-together/MakeItTogether";
import { MediaText } from "@/components/sections/MediaText";
import { Questions } from "@/components/sections/Questions";
import { TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CursorWord } from "@/components/ui/CursorWord";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Media } from "@/components/ui/Media";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { getImage } from "@/lib/images";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Rio: Post more, edit less. | Slate",
  "Rio is Slate’s AI editor for social media content. Drop in your footage and ask: reframe, caption in your brand, cut it down. A first cut on a real timeline.",
);

const introVideo = {
  id: "FM3lO2y3pYeYxJZ6KH8rrcbOkP4LiGmj",
  poster: "/images/video-FM3lO2y3pYeYxJZ6-541340.jpg",
  width: 2048,
  height: 1152,
};

const timelineVideo = {
  id: "hsdh85SWc00d9UPDu8mJ02eFAtAjGBtbCt",
  poster: "/images/video-hsdh85SWc00d9UPD-333b1d.jpg",
  width: 1490,
  height: 1080,
};

const PhoneVideo = ({ id, poster }: { id: string; poster: string }) => <InlineVideo video={{ id, poster, width: 447, height: 782 }} />;
const Picture = ({ name, alt }: { name: string; alt?: string }) => (
  <Media image={getImage(name, { alt })} sizes="(min-width: 700px) 45vw, 90vw" className="size-full" />
);

const features = [
  {
    title: "Reframe to vertical, subject in frame",
    text: "Rio finds the subject you want and keeps them centered as the crop moves from 16:9 to 9:16, even when they lean, turn, or the camera drifts. Works for 4:5 and 1:1 too, with the subject tracked the whole way.",
    media: <PhoneVideo id="qywV5X701GzfvZOcLFH00aejBBqBtVMzBF" poster="/images/video-qywV5X701GzfvZOc-39d625.jpg" />,
  },
  {
    title: "Captions in your brand style",
    text: "Ask Rio to caption your video. Font, color, highlight animation, and safe zones come straight from your brand. Captions land on every clip looking like yours.",
    media: <PhoneVideo id="nPiw1xc501y8hcEdyHg7QvWIEJhAJ9kmH" poster="/images/video-nPiw1xc501y8hcEd-add356.jpg" />,
  },
  {
    title: "Cut a long recording into clips",
    text: "Rio analyzes your entire podcast, webinar, or interview, finds the strongest moments, trims them to length, and edits them into single short clips or cut down compilations based on your direction.",
    media: <Picture name="1793294407-04-rio-longform-cutdown-v2.webp" alt="Rio cutting a 30-second clip from a full podcast episode" />,
  },
  {
    title: "Cut several clips into one tight edit",
    text: "Drop in raw clips and Rio picks the best of each, orders them, trims the handles, and intercuts them into one piece. It can alternate between two takes on request.",
    media: <PhoneVideo id="wW00gXBaBXCpRFTfRF4rSN01fzPkFxmrwc" poster="/images/video-wW00gXBaBXCpRFTf-10b9b1.jpg" />,
    footer: (
      <Button href="https://app.slateteams.com/onboarding" target="_blank" rel="noopener">
        <span>Try it on your footage</span>
      </Button>
    ),
  },
  {
    title: "Remove dead air, bad takes, and filler",
    text: "Pauses, ums, restarts, and the thirty seconds of setup at the top are cut while the pacing stays natural. Rio recommends options based on the pace you want and delivers the edit to your preference.",
    media: <PhoneVideo id="00KlGOV7TgiKx8TBZ7MwHhrV02Sk3TeZlY" poster="/images/video-00KlGOV7TgiKx8TB-3bdb5b.jpg" />,
  },
  {
    title: "Add music and soundfx, adjust audio levels",
    text: "Rio identifies the right licenses tracks and sound effects from Slate's massive library, places it under the edit and levels it so the speaker stays clear. Ask for a mood, a genre, or a beat to cut to.",
    media: <PhoneVideo id="sUZALlJ1CBCXXmYEgnV01Z4vIL01SRWE54" poster="/images/video-sUZALlJ1CBCXXmYE-8a4384.jpg" />,
  },
  {
    title: "Build layouts that change with the conversation",
    text: "Put speakers side by side, stack them above B-roll, or bring four clips into one frame. Rio builds the layouts you describe, reframes each clip to fit, and switches between layouts as the conversation moves.",
    media: <Picture name="1793835600-rio-split-screen-1800x1350.webp" />,
  },
  {
    title: "Keyframe to follow the action",
    text: "Ask Rio to follow a subject, or the ball, to keep dynamic action front and center on a vertical canvas.",
    media: <Picture name="1793835924-action.webp" />,
    footer: (
      <Badge variant="peach" className="text-md-medium">
        Coming Soon
      </Badge>
    ),
  },
];

const testimonials = ["marcela-quintela", "julia-stern", "tyler-cox", "michelle-drennan", "emma-clark", "jennifer-delubac"];

const questions = [
  {
    question: "Does Rio generate video?",
    answer:
      "No. Rio edits the footage, photos, and audio you give it. It doesn’t create footage, b-roll, or avatars, which is why teams with strict AI policies have cleared it.",
  },
  {
    question: "What is Rio?",
    answer:
      "Rio is Slate’s AI video editor, built into the Slate platform: a video editing assistant for social media teams. You drop in raw footage, describe the edit in plain language, and a first cut lands on a real timeline in Slate’s full editor, in your brand’s fonts and presets.",
  },
  {
    question: "Will Rio pass our AI governance review?",
    answer:
      "Rio is built for it. It is non-generative: it edits existing footage and cannot create footage, b-roll, or avatars. Every change is visible and reversible on the timeline, and a human reviews and approves before anything publishes. Enterprise customers with strict AI policies have cleared Slate for exactly this use. Share your policy with us and we’ll walk through it.",
  },
  {
    question: "Will Rio over-edit my footage?",
    answer:
      "No. Rio makes a first pass that gets you most of the way there and stops. You keep prompting, accept its suggestions, or finish by hand. It’s built to save you work, not create work you have to undo.",
  },
  {
    question: "Can I take over and edit manually?",
    answer:
      "Any time. Every edit Rio makes is a real cut on an exposed timeline in Slate’s editor. Grab it, move it, undo it, or finish the edit yourself.",
  },
  {
    question: "Do I need to learn how to prompt?",
    answer:
      "No. Talk to Rio the way you’d brief a teammate: “find the funniest hook and bring it up front,” “cut the bad takes,” “make it vertical.” Casual, imperfect asks work.",
  },
  {
    question: "How does Rio know my brand?",
    answer:
      "Rio edits inside your Slate brand system: approved fonts, caption presets, safe zones, approved assets, and Slate’s licensed music library. There’s nothing to configure per edit.",
  },
  {
    question: "How is Rio different from CapCut or Opus Clip?",
    answer:
      "Most AI clip tools hand you a rendered file: you take what you get or start over. Rio works on an editable timeline inside Slate, applies your brand system automatically, and keeps your whole team’s projects, assets, and review flow in one place.",
  },
  {
    question: "What can Rio edit?",
    answer:
      "Almost anything a social team shoots. Rio is strongest wherever people are talking: interviews, pressers, podcasts, webinars, keynotes, mini mics, customer calls, and talking-head explainers, because it reads the transcript to find the moments. It also builds multi-clip reels and recaps from the clips you hand it, cuts behind-the-scenes and skit footage for timing, and reframes any of it for vertical. If it was shot by your team, Rio can work with it.",
  },
  {
    question: "How do I get started?",
    answer: "Rio is available with a self-serve trial inside Slate. Usage runs on AI Credits, and each plan comes with a credit allocation.",
  },
];

export default function RioPage() {
  return (
    <main>
      <Hero />
      <div className="enter-fade mb-fluid-3xl">
        <FeatureGrid title="One prompt away from your next edit." features={features} />
        <MediaText
          eyebrow="Watch it work"
          title="It edits on a real timeline, in front of you."
          media={<InlineVideo video={timelineVideo} objectFit="contain" />}
          mediaSide="right"
          mediaRatio="1490 / 1080"
          button={{ href: "https://app.slateteams.com/onboarding", label: "Start for free" }}
        >
          <p>
            Rio doesn’t hand you a finished file. It makes the cuts on Slate’s timeline while you watch, then tells you what it changed: the clips it trimmed,
            the moments it picked, the audio it leveled. Every edit is a layer you can move, undo, or finish by hand.
          </p>
        </MediaText>
        <MediaText
          eyebrow="Inside your brand system"
          title="Your brand, already loaded."
          media={<Media image={getImage("1793228265-03-rio-brand-applied-v5.webp")} fit="natural" sizes="(min-width: 1000px) 45vw, 90vw" className="w-full" />}
          mediaSide="left"
          button={{ href: "/get-in-touch", label: "Request a demo" }}
        >
          <p>
            Fonts, colors, text presets, overlays, safe zones, and licensed music are in the Brand Hub before you open a project. Rio uses them on every edit,
            so the first cut already looks like your team made it. It edits the footage you shot and never generates video.
          </p>
        </MediaText>
        <MediaText
          eyebrow="COMING SOON"
          title="It learns how you edit"
          media={<Media image={getImage("1793837727-editingprefs.webp")} fit="natural" sizes="(min-width: 1000px) 45vw, 90vw" className="w-full" />}
          mediaSide="right"
        >
          <p>
            Rio remembers your preferences and applies them to future edits. Save repeatable instructions as Editing Skills your whole team can use—from how you
            open a recap to how you pace an interview. Less explaining. More edits that feel like yours.
          </p>
        </MediaText>
        <TestimonialsCarousel ids={testimonials} />
        <MakeItTogether
          text="Rio lives in the same workspace your whole team already uses. Share a project, save an editing style, leave timestamped feedback, and pick up where anyone left off."
          button={{ href: "/get-in-touch", label: "Request a demo" }}
          points={[
            "Timestamped video feedback",
            "Frame-level comments",
            "Real-time project comments",
            "External review links",
            "Project status updates",
          ]}
        />
        <Questions title="More about Rio" items={questions} />
      </div>
    </main>
  );
}

const Hero = () => (
  <div className="container-sm pt-safe-header">
    <div className="mb-fluid-xl grid grid-cols-14 gap-gutter gap-y-fluid-xl">
      <div className="col-span-full flex flex-col items-center gap-fluid-md text-center">
        <CursorWord playOnVisible className="enter-fade w-full">
          <h1 className="heading-2xl mx-auto max-w-[20ch] text-pretty text-forest-500">
            Post <strong>more.</strong> Edit less.
          </h1>
        </CursorWord>
        <p className="enter-fade text-lg mx-auto max-w-[40ch] text-pretty text-forest-300">
          Hand off the tedious parts of editing to Slate’s AI. Ask Rio to cut the pauses, reframe speakers, or find a different opening. You direct. It edits.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Button href="https://app.slateteams.com/onboarding" className="enter-pop motion-safe:delay-200">
            <span>Start for free</span>
          </Button>
          <Button href="/get-in-touch" variant="white" className="enter-pop motion-safe:delay-300">
            <span>Contact sales</span>
          </Button>
        </div>
      </div>
      <div className="overflow-hidden rounded-md bg-neutral-300 max-md:col-span-full md:col-span-12 md:col-start-2">
        <div className="enter-fade size-full">
          <VideoPlayer video={introVideo} />
        </div>
      </div>
    </div>
  </div>
);
