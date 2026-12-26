import { Album, Eye } from "lucide-react";
import type { CSSProperties } from "react";
import { Media } from "@/components/ui/Media";
import { styleKitMedia, workflowMedia } from "@/content/media";
import type { ImageData } from "@/lib/types";
import { FeatureModal } from "../FeatureModal";
import { AssetCard } from "./brand-hub/AssetCard";
import { BrandHubRoot } from "./brand-hub/BrandHubRoot";
import { SoundTile } from "./brand-hub/SoundTile";
import { Tile } from "./brand-hub/Tile";
import { Track } from "./brand-hub/Track";
import { typefaces } from "./brand-hub/typefaces";

const collections = [
  { name: "Podcasts", count: 10 },
  { name: "Interviews", count: 23 },
  { name: "Livestreams", count: 24 },
];
const colors = ["lavender", "purple", "bolt", "navy", "gold", "orange", "forest-500", "clay"];
const sounds = ["Show_Intro_Theme", "Soft Whoosh", "Caption_Pop", "Room Tone", "Crowd_Reaction", "Outro_Sting"];

/** The brand kit: while scrolling, a yellow panel shrinks to a window that fills up with a client's fonts, colors and pictures */
export function BrandHub() {
  return (
    <BrandHubRoot>
      {/* Measures how far the section has scrolled, for BrandHub.behaviour.ts */}
      <div
        className="pointer-events-none absolute inset-0 -z-1 w-px max-md:hidden"
        data-scroll=""
        data-scroll-event-progress="brandHubFlip"
        data-scroll-position="start,end"
        data-scroll-offset="100%,20"
        aria-hidden="true"
      />
      <div className="c-brand-hub_panel relative grid gap-gutter md:grid-cols-16 md:rounded-[2.5rem]">
        <div className="c-brand-hub_bg absolute inset-0 rounded-lg bg-gold" aria-hidden="true" />
        <h2 className="c-brand-hub_label text-lg z-2 text-forest-500 max-md:relative max-md:mb-fluid-md md:absolute md:top-fluid-md md:left-fluid-md">
          Brand Kit
        </h2>
        <header className="relative z-2 max-md:mb-fluid-2xl md:col-span-14 md:col-start-2 md:pt-fluid-4xl md:pb-fluid-7xl motion-reduce:md:pb-fluid-4xl">
          <p className="heading-xl text-pretty max-md:max-w-[22ch] md:max-w-[18ch]">Share your style once. Every clip follows it.</p>
          <FeatureModal
            eyebrow="Brand Kit"
            title="Your look, in every batch."
            image={workflowMedia.brand}
            text="Send us your fonts, colors, logo and a few clips you like. We turn them into one style for captions, titles and layouts, and use it for every clip. That way hundreds of clips still look like they come from the same show."
            link={{ href: "/how-it-works", label: "See how we work" }}
          />
        </header>
        <div className="relative z-2 flex flex-col max-md:gap-fluid-xl max-md:p-unit-md md:col-start-5 md:col-end-13 md:gap-fluid-md">
          <div className="c-brand-hub_bg-ghost absolute rounded-lg max-md:inset-0 md:-inset-fluid-md" aria-hidden="true" />
          <div className="c-brand-hub_label-ghost text-lg relative z-2 w-fit text-forest-500" aria-hidden="true">
            Brand Kit
          </div>
          <div className="relative z-2 flex flex-col max-md:gap-fluid-sm md:gap-fluid-xs">
            <p className="text-md-medium text-forest-500">Collections</p>
            <Track className="c-brand-hub_collections-track">
              {collections.map((collection, index) => (
                <Collection key={collection.name} {...collection} index={index} />
              ))}
            </Track>
          </div>
          <div className="relative z-2 flex flex-col max-md:gap-fluid-sm md:gap-fluid-xs">
            <h3 className="text-md-medium text-forest-500">Assets</h3>
            <div className="grid grid-cols-2 gap-gutter">
              <AssetCard title="Colors" from="left">
                {colors.map((color) => (
                  <Tile key={color} style={{ backgroundColor: `var(--color-${color})` }} aria-hidden="true" />
                ))}
              </AssetCard>
              <AssetCard title="Typographies" from="right">
                {typefaces.map(({ name, path }) => (
                  <Tile key={name} className="bg-neutral-300" title={name} aria-hidden="true">
                    <svg className="size-full" viewBox="0 0 125 125">
                      <path d={path} fill="var(--color-forest-500)" />
                    </svg>
                  </Tile>
                ))}
              </AssetCard>
              <AssetCard title="Photos & Videos" from="left">
                {pictures(styleKitMedia.photos)}
              </AssetCard>
              <AssetCard title="Graphics" from="right">
                {pictures(styleKitMedia.graphics)}
              </AssetCard>
              <AssetCard title="Overlays" from="left">
                {pictures(styleKitMedia.overlays)}
              </AssetCard>
              <AssetCard title="Audio" from="right">
                {sounds.map((name) => (
                  <SoundTile key={name} name={name} />
                ))}
              </AssetCard>
            </div>
          </div>
        </div>
      </div>
    </BrandHubRoot>
  );
}

const pictures = (images: ImageData[]) =>
  images.map((image) => (
    <Tile key={image.src} className="bg-neutral-300">
      <Media image={image} className="size-full" sizes="(min-width: 1000px) 12vw, 30vw" />
    </Tile>
  ));

/** A folder with assets, which pops up when it comes into view */
function Collection({ name, count, index }: { name: string; count: number; index: number }) {
  return (
    <div className="c-brand-hub_collection relative min-w-0" data-scroll="" data-scroll-offset="10%" style={{ "--stagger-index": index } as CSSProperties}>
      <div className="c-brand-hub_collection-bg absolute inset-0 rounded-md bg-white" aria-hidden="true" />
      <div className="c-brand-hub_collection-content relative z-1 flex items-center gap-3 px-4 py-3.5 md:py-3">
        <Album className="size-6 shrink-0 stroke-2 text-grey-400 md:size-5 md:stroke-[1.667] 2xl:size-6 2xl:stroke-2" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-md-medium md:text-sm 2xl:text-md-medium truncate text-forest-500">{name}</span>
            <Eye className="size-4 shrink-0 text-grey-400" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="text-sm text-forest-300">{`${count} assets`}</p>
        </div>
      </div>
    </div>
  );
}
