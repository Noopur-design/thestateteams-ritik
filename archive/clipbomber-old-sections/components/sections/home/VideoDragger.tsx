import { InlineVideo } from "@/components/ui/InlineVideo";
import { Rive } from "@/components/ui/Rive";
import { homeMedia, workflowMedia } from "@/content/media";
import { FeatureModal } from "../FeatureModal";
import { StepText } from "./StepText";
import { VideoDraggerRoot } from "./video-dragger/VideoDraggerRoot";

/** Step 1: a request is typed, recordings are dropped onto it, and a finished clip starts playing */
export function VideoDragger() {
  return (
    <div className="container-sm my-fluid-4xl max-sm:mt-0">
      <VideoDraggerRoot>
        <div className="relative grid grid-cols-14 gap-gutter overflow-hidden" data-scene-stage="">
          <div className="col-span-full self-end max-sm:order-2 sm:col-span-6">
            {/* Room for the part of the drag scene above the panel */}
            <div className="aspect-4/3 sm:hidden" />
            <div className="relative aspect-633/771 overflow-hidden rounded-md sm:rounded-lg">
              <div className="invisible absolute inset-0" data-drop-video="">
                <InlineVideo video={homeMedia.upload} playMode="manual" />
              </div>
              <Rive
                scene="img-video-draggers"
                artboard="video-upload_left-panel"
                stateMachine="video-upload_left-panel"
                artboardMobile="mobile_video-upload_left-panel"
                stateMachineMobile="mobile_video-upload_left-panel"
                mobileBreakpoint="sm"
                className="absolute -inset-px"
              />
            </div>
          </div>
          <div className="relative col-span-full max-sm:contents sm:max-lg:col-span-7 md:col-start-8 lg:col-end-13 xl:pt-fluid-3xl">
            <div className="col-span-full max-sm:order-3">
              <StepText step={1} />
              <FeatureModal
                eyebrow="How It Works"
                title="What to send us."
                text="Your long-form video in the best quality you have, plus a few notes: the platforms you publish on, the style you like, and any topics or lines to leave out. Separate camera angles and sound recordings are welcome too."
                image={workflowMedia.upload}
                link={{ href: "/how-it-works", label: "See the full process" }}
              />
            </div>
            <div className="pointer-events-none absolute inset-0 col-span-full max-sm:order-1">
              <Rive
                scene="img-video-draggers"
                artboard="video-upload_dragger"
                stateMachine="video-upload_dragger"
                artboardMobile="mobile_video-upload_dragger"
                stateMachineMobile="mobile_video-upload_dragger"
                mobileBreakpoint="sm"
                className="aspect-335/500 max-sm:w-full sm:ml-1 sm:aspect-840/771 sm:h-full sm:-translate-x-1/2"
              />
            </div>
          </div>
        </div>
      </VideoDraggerRoot>
    </div>
  );
}
