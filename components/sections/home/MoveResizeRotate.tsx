import { FeatureModal } from "@/components/sections/FeatureModal";
import { homeMedia, workflowMedia } from "@/content/media";
import { DesignEditor } from "./move-resize-rotate/DesignEditor";

/** A small design editor to play with: choose the color, typeface and photo of a design whose texts move by themselves */
export function MoveResizeRotate() {
  return (
    <div className="container-sm my-fluid-4xl">
      <DesignEditor photos={homeMedia.designs}>
        <div className="wysiwyg-forest heading-md wysiwyg text-pretty">
          <p>Your colors, your type, your titles. Pick a direction, and we carry it through every clip.</p>
        </div>
        <FeatureModal
          eyebrow="Editing Styles"
          title="A style that fits your channel."
          image={workflowMedia.styles}
          text="Start from one of our editing styles, Clean, Dynamic or Story, and add your own fonts, colors and logo. Custom motion graphics and complex animations are possible too, and may require separate pricing."
          link={{ href: "/how-it-works#editing-styles", label: "Compare the styles" }}
        />
      </DesignEditor>
    </div>
  );
}
