import { InlineVideo } from "@/components/ui/InlineVideo";
import { Rive } from "@/components/ui/Rive";
import { FeatureModal } from "../FeatureModal";
import { VideoDraggerRoot } from "./video-dragger/VideoDraggerRoot";

const video = { id: "gIIin0138Q7UxIt65h1KStYhV393IAMnM", poster: "/images/video-gIIin0138Q7UxIt6-f6fdde.jpg", width: 447, height: 782 };

/** Rio, the AI editor: a prompt is typed, videos are dropped onto it, and the edited video starts playing */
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
                <InlineVideo video={video} playMode="manual" />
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
              <p className="heading-md text-pretty">
                Create with simple prompts and let AI handle the heavy lifting, so you can focus on the finishing touches.
              </p>
              <FeatureModal
                eyebrow="Rio: the AI Editor"
                title="Say the edit. Rio makes it."
                text="Rio edits your real footage by asking. Tell it the cut, the captions, or the reframe, and it builds the edit on a timeline you can finish, in your brand. It never generates video."
                image="1793324992-01-rio-thumbnail.webp"
                link={{ href: "/products/rio", label: "Discover the product" }}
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
