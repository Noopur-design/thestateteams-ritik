import { Briefcase, Cpu, GraduationCap, LayoutTemplate, Megaphone, Newspaper, Scissors, ShoppingBag, Smartphone, Trophy, Zap } from "lucide-react";
import type { Solution } from "@/lib/page-content";
import { verticalVideo } from "./vertical-video";
import { paidSocialAds } from "./paid-social-ads";
import { realTimeContent } from "./real-time-content";
import { podcastInterviewWebinarClips } from "./podcast-interview-webinar-clips";
import { brandedSocialGraphics } from "./branded-social-graphics";
import { sports } from "./sports";
import { media } from "./media";
import { agencies } from "./agencies";
import { consumerBrands } from "./consumer-brands";
import { b2bTech } from "./b2b-tech";
import { higherEducation } from "./higher-education";

/** Every solution, in the order of /solutions and of the previous/next tabs */
export const solutions: Solution[] = [
  {
    slug: "vertical-video",
    kind: "useCase",
    title: "Vertical Video",
    text: "All of your clips and designs, on-brand, built for vertical",
    icon: Smartphone,
    image: "1791910958-00-vertical-video-ee70be.webp",
    thumbnail: "1791910958-00-vertical-video-879ef8.webp",
    page: verticalVideo,
  },
  {
    slug: "paid-social-ads",
    kind: "useCase",
    title: "Paid Social Ads",
    text: "More ad variations from footage you already have",
    icon: Megaphone,
    image: "1791904871-00-paid-social-ads-9ba733.webp",
    thumbnail: "1791904871-00-paid-social-ads-5a37b0.webp",
    page: paidSocialAds,
  },
  {
    slug: "real-time-content",
    kind: "useCase",
    title: "Real-Time Content",
    text: "Post it while it’s still happening.",
    icon: Zap,
    image: "1792621973-real-time-vanity-fair-dark-88c6e0.webp",
    thumbnail: "1792621973-real-time-vanity-fair-dark-631a06.webp",
    page: realTimeContent,
  },
  {
    slug: "podcast-interview-webinar-clips",
    kind: "useCase",
    title: "Podcast, Interview & Webinar Clips",
    text: "One recording. A week of posts.",
    icon: Scissors,
    thumbnail: "1791988968-00-podcast-interview-webinar-clips-b79b7b.webp",
    page: podcastInterviewWebinarClips,
  },
  {
    slug: "branded-social-graphics",
    kind: "useCase",
    title: "Branded Social Graphics",
    text: "Carousels, thumbnails, matchups, quote cards. Designed once, filled by the whole team.",
    icon: LayoutTemplate,
    image: "1793642226-01-connected-carousel-hero-f4dc89.webp",
    thumbnail: "1793642226-01-connected-carousel-hero-9f1b44.webp",
    page: brandedSocialGraphics,
  },
  {
    slug: "sports",
    kind: "industry",
    title: "Slate for Sports",
    text: "The creative platform sports social runs on.",
    icon: Trophy,
    image: "1793124971-emilio-garcia-awdcgddedh0-unsplash-06c5dd.webp",
    thumbnail: "1793124971-emilio-garcia-awdcgddedh0-unsplash-0b856e.webp",
    page: sports,
  },
  {
    slug: "media",
    kind: "industry",
    title: "Slate for Media & Publishers",
    text: "More content, same team, zero off-brand posts.",
    icon: Newspaper,
    image: "1792016215-austin-distel-pks3hczmyts-unsplash-130e11.webp",
    thumbnail: "1792016215-austin-distel-pks3hczmyts-unsplash-b87bae.webp",
    page: media,
  },
  {
    slug: "agencies",
    kind: "industry",
    title: "Slate for Agencies",
    text: "Every client on brand. Every retainer more profitable.",
    icon: Briefcase,
    image: "1792016214-vitaly-gariev-ru1_dcersns-unsplash-e986da.webp",
    thumbnail: "1792016214-vitaly-gariev-ru1_dcersns-unsplash-f23343.webp",
    page: agencies,
  },
  {
    slug: "consumer-brands",
    kind: "industry",
    title: "Slate for Consumer Brands",
    text: "More content, more channels, same team, same brand.",
    icon: ShoppingBag,
    image: "1792016215-mk-2-gwnagjqeauo-unsplash-68ff72.webp",
    thumbnail: "1792016215-mk-2-gwnagjqeauo-unsplash-9bf6cc.webp",
    page: consumerBrands,
  },
  {
    slug: "b2b-tech",
    kind: "industry",
    title: "Slate for B2B Tech",
    text: "Production capacity without adding complexity.",
    icon: Cpu,
    image: "1792016215-william-liu-ryticsv2due-unsplash-8b8d7e.webp",
    thumbnail: "1792016215-william-liu-ryticsv2due-unsplash-7b963c.webp",
    page: b2bTech,
  },
  {
    slug: "higher-education",
    kind: "industry",
    title: "Slate for Higher Education",
    text: "Every sport, every game day, one creative staff.",
    icon: GraduationCap,
    image: "1793125108-rut-miit-hprgrfoiybc-unsplash-edited-f96bac.webp",
    thumbnail: "1793125108-rut-miit-hprgrfoiybc-unsplash-edited-bb63a4.webp",
    page: higherEducation,
  },
];
