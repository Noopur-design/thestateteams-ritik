import { Maximize2 } from "lucide-react";
import { FeatureModal } from "@/components/sections/FeatureModal";
import { IconButton } from "@/components/ui/IconButton";
import { portfolioMedia, workflowMedia } from "@/content/media";
import { MediaHubStage } from "./media-hub/MediaHubStage";

const modalTitle = "Finished clips, in planned batches.";

/** Delivery: a wall of clips that packs itself into a folder while the page scrolls */
export function MediaHub() {
  return (
    <MediaHubStage photos={portfolioMedia} className="container my-fluid-4xl md:my-fluid-5xl md:mt-fluid-6xl">
      <div className="wysiwyg-forest heading-md wysiwyg text-balance! md:max-w-[20ch]">
        <p>Every batch of finished clips arrives in one place, ready to post.</p>
      </div>
      <FeatureModal
        eyebrow="Delivery"
        title={modalTitle}
        image={workflowMedia.library}
        text="We agree on a schedule at the start. After that, your clips arrive in batches, in one central place, as 1080 × 1920 files. No separate editors to chase, and no links scattered across ten conversations."
        link={{ href: "/pricing", label: "View Pricing" }}
        trigger={
          <>
            {/* The whole tile is the button, the round icon only shows it */}
            <button type="button" aria-label={modalTitle} className="absolute inset-0 z-1 cursor-pointer rounded-[inherit]" />
            <IconButton
              decorative
              icon={Maximize2}
              size="md"
              className="z-0 mt-fluid-sm md:[@media(hover:hover)]:group-hover:before:scale-105 md:[@media(hover:hover)]:group-hover:after:scale-x-105 md:[@media(hover:hover)]:group-hover:after:scale-y-105 md:[@media(hover:hover)]:group-hover:after:opacity-100"
            />
          </>
        }
      />
    </MediaHubStage>
  );
}
