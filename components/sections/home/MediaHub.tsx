import { Maximize2 } from "lucide-react";
import { FeatureModal } from "@/components/sections/FeatureModal";
import { IconButton } from "@/components/ui/IconButton";
import { getImage } from "@/lib/images";
import { MediaHubStage } from "./media-hub/MediaHubStage";

// Four columns of four on large screens
const photos = [
  "1791217031-media-hub-01.webp",
  "1791217030-media-hub-02.webp",
  "1791217030-media-hub-03.webp",
  "1791217030-media-hub-04.webp",

  "1791217030-media-hub-05.webp",
  "1791217030-media-hub-06.webp",
  "1791217030-media-hub-07.webp",
  "1791217030-media-hub-08.webp",

  "1791217030-media-hub-10.webp",
  "1791217030-media-hub-11.webp",
  "1791217031-media-hub-12.webp",
  "1791217030-media-hub-13.webp",

  "1791217031-media-hub-14.webp",
  "1791217030-media-hub-15.webp",
  "1791217030-media-hub-16.webp",
  "1791217031-media-hub-17.webp",
];

const modalTitle = "All your team’s footage, where you create.";

/** A wall of photos that packs itself into a folder while the page scrolls */
export function MediaHub() {
  return (
    <MediaHubStage photos={photos.map((name) => getImage(name))} className="container my-fluid-4xl md:my-fluid-5xl md:mt-fluid-6xl">
      <div className="wysiwyg-forest heading-md wysiwyg text-balance! md:max-w-[20ch]">
        <p>Keep every photo, video and asset organized, searchable, and ready to reuse from one central media library.</p>
      </div>
      <FeatureModal
        eyebrow="Media Hub"
        title={modalTitle}
        image="1792624286-05-media-hub-thumbnail.webp"
        text="Media Hub is the shared media library inside Slate. Upload once, organize by folder and campaign, search by term, and pull photos and video straight into any project on web or in the Slate mobile app (iOS and Android). Connected to Getty Images, PhotoShelter, Greenfly, Slack, and Sprout Social, with AI search across everything you’ve shot coming soon."
        link={{ href: "/products/media-hub", label: "Discover the product" }}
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
