import { FeatureModal } from "@/components/sections/FeatureModal";
import { workflowMedia } from "@/content/media";
import { TimelineScene } from "./scroll-bars/TimelineScene";
import { StepText } from "./StepText";

/** Step 3, with a video timeline that slides along while the page scrolls */
export function ScrollBars() {
  return (
    <div className="my-fluid-4xl">
      <div className="container-sm mb-fluid-xl">
        <div className="grid grid-cols-14 gap-gutter">
          <div className="col-span-full mt-fluid-md sm:col-span-7 md:col-start-6 md:mt-fluid-xs lg:col-span-5 lg:col-start-9">
            <StepText step={3} />
            <FeatureModal
              eyebrow="How It Works"
              title="From a moment to a finished clip."
              image={workflowMedia.formats}
              text="Each clip gets a clean start and finish, animated captions, 9:16 framing that follows the speaker, and standard audio enhancement. You choose the editing style, and we apply it to the whole batch."
              link={{ href: "/how-it-works", label: "See the full process" }}
            />
          </div>
        </div>
      </div>
      <TimelineScene />
    </div>
  );
}
