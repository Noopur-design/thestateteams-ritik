import { FeatureModal } from "@/components/sections/FeatureModal";
import { getImage } from "@/lib/images";
import { DesignEditor } from "./move-resize-rotate/DesignEditor";

const photos = [
  "1788213267-bf618325ea289d31c1979ad5363e4a103006d07c-2d429a.webp",
  "1788213267-9f8522d025d3ea269011f6ebfd3cc71f32077ca3-ccb54d.webp",
  "1788213267-e8e882e38d21277592d73ffed6ce571196d320f0-276dfa.webp",
];

/** A small design editor to play with: choose the color, typeface and photo of a design whose texts move by themselves */
export function MoveResizeRotate() {
  return (
    <div className="container-sm my-fluid-4xl">
      <DesignEditor photos={photos.map((name) => getImage(name))}>
        <div className="wysiwyg-forest heading-md wysiwyg text-pretty">
          <p>Design graphics and cut video in one editor, with your colors, type, and layouts already in place.</p>
        </div>
        <FeatureModal
          eyebrow="Creation Studio"
          title="The fast, uncomplicated editor for content teams."
          image="1792621495-02-creation-studio-thumbnail.webp"
          text="Creation Studio is Slate’s video and image editor for marketing teams, in the browser and in the Slate mobile app (iOS and Android). Cut video, design graphics, caption, reframe, and export for every platform, with your brand loaded, AI tools for the tedious parts built in, and Rio ready to make the first cut."
          link={{ href: "/products/creation-studio", label: "Discover the product" }}
        />
      </DesignEditor>
    </div>
  );
}
