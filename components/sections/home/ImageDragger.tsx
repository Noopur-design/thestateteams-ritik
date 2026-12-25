import { InlineVideo } from "@/components/ui/InlineVideo";
import { Rive } from "@/components/ui/Rive";
import { FeatureModal } from "../FeatureModal";
import { ImageDraggerRoot } from "./image-dragger/ImageDraggerRoot";
import { LayersPanel } from "./image-dragger/LayersPanel";

const video = { id: "F9LrcpVtwEzOKocvTJ35CRRxcx00qY4bF", poster: "/images/video-F9LrcpVtwEzOKocv-e5bb67.jpg", width: 447, height: 782 };

/** Branded templates: a picture is dropped onto a template, next to the list of its layers */
export function ImageDragger() {
  return (
    <div className="container-sm my-fluid-3xl max-sm:mt-fluid-lg">
      <ImageDraggerRoot>
        <div className="relative grid aspect-188/320 grid-cols-16 gap-gutter sm:aspect-1265/641" data-scene-stage="">
          <div className="col-span-full self-end sm:col-span-8">
            <div className="relative aspect-335/368 overflow-hidden rounded-md sm:aspect-726/569 sm:rounded-lg">
              <div className="invisible absolute inset-0" data-drop-video="">
                <InlineVideo video={video} playMode="manual" />
              </div>
              <Rive
                scene="img-video-draggers"
                artboard="image-dragger_left-panel"
                stateMachine="image-dragger_left-panel"
                artboardMobile="mobile_image-dragger_left-panel"
                stateMachineMobile="mobile_image-dragger_left-panel"
                mobileBreakpoint="sm"
                rootMargin="100%"
                className="relative size-full"
              />
            </div>
          </div>
          <div className="pointer-events-none absolute inset-0">
            <Rive
              scene="img-video-draggers"
              artboard="image-dragger_dragger"
              stateMachine="image-dragger_dragger"
              artboardMobile="mobile_image-dragger_dragger"
              stateMachineMobile="mobile_image-dragger_dragger"
              mobileBreakpoint="sm"
              rootMargin="100%"
              className="size-full"
            />
          </div>
        </div>
        <div className="relative mt-fluid-sm grid grid-cols-14 gap-gutter">
          <div className="col-span-full sm:col-span-7 lg:col-span-5">
            <p className="heading-md text-pretty">
              Build design-forward templates with editable zones and locked elements, giving your team the freedom to move faster.
            </p>
            <FeatureModal
              eyebrow="Branded Templates"
              title="Design it once. Let the whole team fill it."
              image="1792624800-07-branded-templates-thumbnail.webp"
              text="Branded Templates turn the PSDs your designers already make into layouts anyone on the team can fill. Lock the layers that define your brand, leave editable the ones that change, and ship game-day graphics, announcements, and videos without a design request or a review on every post."
              link={{ href: "/products/branded-templates", label: "Discover the product" }}
            />
          </div>
          <div className="col-start-9 col-end-14 max-sm:hidden md:-mt-fluid-4xl xl:col-end-13">
            <div className="translate-y-[-30%] xl:ml-[10%]">
              <LayersPanel />
            </div>
          </div>
        </div>
      </ImageDraggerRoot>
    </div>
  );
}
