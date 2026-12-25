import { Captions, Files, Film, LayoutDashboard, LayoutList, Users } from "lucide-react";
import { RioIcon } from "@/components/icons/brand";
import type { Product } from "@/lib/page-content";
import { rio } from "./rio";
import { creationStudio } from "./creation-studio";
import { collaboration } from "./collaboration";
import { brandHub } from "./brand-hub";
import { mediaHub } from "./media-hub";
import { captions } from "./captions";
import { brandedTemplates } from "./branded-templates";

/** Every product, in the order of /products and of the previous/next tabs */
export const products: Product[] = [
  {
    slug: "rio",
    title: "Rio",
    text: "Rio, Slate’s AI editor: describe the cut and get a first pass on a real timeline, in your brand.",
    icon: RioIcon,
    image: "1793324992-01-rio-thumbnail.webp",
    cardImage: "1793324992-01-rio-thumbnail-a4baf4.webp",
    page: rio,
  },
  {
    slug: "creation-studio",
    title: "Creation Studio",
    text: "Video and graphics in one on-brand editor with AI built in, on desktop and mobile. Built for the pace of social.",
    icon: Film,
    image: "1792621495-02-creation-studio-thumbnail.webp",
    cardImage: "1792621495-02-creation-studio-thumbnail-a90854.webp",
    page: creationStudio,
  },
  {
    slug: "collaboration",
    title: "Collaboration",
    text: "Shared projects, external review links, frame-level comments, statuses, and approvals, all where the content gets made.",
    icon: Users,
    image: "1792622475-03-collaboration-thumbnail.webp",
    cardImage: "1792622475-03-collaboration-thumbnail-b0501a.webp",
    page: collaboration,
  },
  {
    slug: "brand-hub",
    title: "Brand Hub",
    text: "Fonts, colors, templates, presets, and licensed audio in one place, applied automatically in every project.",
    icon: LayoutDashboard,
    image: "1792622882-04-brand-hub-thumbnail.webp",
    cardImage: "1792622882-04-brand-hub-thumbnail-629b08.webp",
    page: brandHub,
  },
  {
    slug: "media-hub",
    title: "Media Hub",
    text: "A shared media library, connected to your sources, one click from every project.",
    icon: Files,
    image: "1792624286-05-media-hub-thumbnail.webp",
    cardImage: "1792624286-05-media-hub-thumbnail-8bedcc.webp",
    isNew: true,
    page: mediaHub,
  },
  {
    slug: "captions",
    title: "Captions",
    text: "Auto-captions styled by your brand presets, translated for every market, exported with the video or as SRT.",
    icon: Captions,
    image: "1793398427-chatgpt-image-oct-30-2026-03_13_28-pm.webp",
    cardImage: "1793398427-chatgpt-image-oct-30-2026-03_13_28-pm-893973.webp",
    page: captions,
  },
  {
    slug: "branded-templates",
    title: "Branded Templates",
    text: "Turn designer-built PSDs into templates your team fills without a design request, with the brand locked.",
    icon: LayoutList,
    image: "1792624800-07-branded-templates-thumbnail.webp",
    cardImage: "1792624800-07-branded-templates-thumbnail-c120ed.webp",
    page: brandedTemplates,
  },
];
