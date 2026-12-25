import { FeatureModal } from "@/components/sections/FeatureModal";
import { TimelineScene } from "./scroll-bars/TimelineScene";

/** Text about the video timeline, with a timeline that slides along while the page scrolls */
export function ScrollBars() {
  return (
    <div className="my-fluid-4xl">
      <div className="container-sm mb-fluid-xl">
        <div className="grid grid-cols-14 gap-gutter">
          <div className="col-span-full mt-fluid-md sm:col-span-7 md:col-start-6 md:mt-fluid-xs lg:col-span-5 lg:col-start-9">
            <div className="wysiwyg-forest heading-md wysiwyg text-pretty">
              <p>Edit videos with an easy-to-use timeline, giving you precise control over every layer, animation, and custom easing.</p>
            </div>
            <FeatureModal
              eyebrow="Podcast, Interview & Webinar Clips"
              title="One recording. A week of posts."
              image="1792004368-00-podcast-interview-webinar-clips.webp"
              text="Turn an hour of talking into the five clips worth posting without scrubbing the whole file. Slate reads the transcript, surfaces the strongest moments, cuts them to length, reframes for vertical, and captions them in your style. Ready for review, not for repair."
              link={{ href: "/solutions/podcast-interview-webinar-clips", label: "Discover the solution" }}
            />
          </div>
        </div>
      </div>
      <TimelineScene />
    </div>
  );
}
