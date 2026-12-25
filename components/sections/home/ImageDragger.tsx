import { InlineVideo } from "@/components/ui/InlineVideo";
import { Rive } from "@/components/ui/Rive";
import { homeMedia, workflowMedia } from "@/content/media";
import { FeatureModal } from "../FeatureModal";
import { ImageDraggerRoot } from "./image-dragger/ImageDraggerRoot";
import { LayersPanel } from "./image-dragger/LayersPanel";

/** A layout for a show: a picture is dropped onto it, next to the list of its layers */
export function ImageDragger() {
  return (
    <div className="container-sm my-fluid-3xl max-sm:mt-fluid-lg">
      <ImageDraggerRoot>
        <div className="relative grid aspect-188/320 grid-cols-16 gap-gutter sm:aspect-1265/641" data-scene-stage="">
          <div className="col-span-full self-end sm:col-span-8">
            <div className="relative aspect-335/368 overflow-hidden rounded-md sm:aspect-726/569 sm:rounded-lg">
              <div className="invisible absolute inset-0" data-drop-video="">
                <InlineVideo video={homeMedia.template} playMode="manual" />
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
            <p className="heading-md text-pretty">Titles, logo and artwork get a fixed place in a layout made for your show. New episodes slot right in.</p>
            <FeatureModal
              eyebrow="Consistent Editing"
              title="Clip one and clip one hundred, in the same style."
              image={workflowMedia.styles}
              text="High volume only works when quality does not depend on who is editing that day. We set up a layout for your show, with a fixed place for titles, captions and logo, and reuse it for every recording you send."
              link={{ href: "/services", label: "Explore our services" }}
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
