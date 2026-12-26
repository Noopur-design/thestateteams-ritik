import { FeatureModal } from "@/components/sections/FeatureModal";
import { workflowMedia } from "@/content/media";
import { CollaborateScene } from "./collaborate/CollaborateScene";
import { StepText } from "./StepText";

/** Step 4: a batch goes from review to approved, in two animations that react to each other */
export function Collaborate() {
  return (
    <div className="container-sm my-fluid-4xl md:mb-fluid-5xl">
      <CollaborateScene>
        <StepText step={4} />
        <FeatureModal
          eyebrow="How It Works"
          title="Checked by us, then by you."
          image={workflowMedia.delivery}
          text="Before a batch goes out, we check captions, framing, sound and export. Then it is your turn: collect your team’s comments on the batch and send them in one go. One consolidated revision round is included."
          link={{ href: "/how-it-works", label: "See the full process" }}
        />
      </CollaborateScene>
    </div>
  );
}
