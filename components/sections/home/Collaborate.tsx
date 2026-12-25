import { FeatureModal } from "@/components/sections/FeatureModal";
import { CollaborateScene } from "./collaborate/CollaborateScene";

/** Working together on a project: two animations that react to each other, with a text below */
export function Collaborate() {
  return (
    <div className="container-sm my-fluid-4xl md:mb-fluid-5xl">
      <CollaborateScene>
        <div className="wysiwyg-forest heading-md wysiwyg text-pretty">
          <p>Invite teammates, leave feedback in context, and move every project from draft to approved in one place.</p>
        </div>
        <FeatureModal
          eyebrow="Collaboration"
          title="Review where you create. Replace the round-trip."
          image="1792622475-03-collaboration-thumbnail.webp"
          text="Slate’s collaboration tools keep the whole team, and anyone outside it, in one shared project: cloud-saved work, external review links, comments pinned to the exact frame, @mentions, project statuses, Editor and Viewer access, and approvals from the Slate mobile app. The post gets better without the file ever leaving Slate, and without a second tool to review it in."
          link={{ href: "/products/collaboration", label: "Discover the product" }}
        />
      </CollaborateScene>
    </div>
  );
}
