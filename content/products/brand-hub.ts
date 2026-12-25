import { FileImage, FolderOpen, Frame, Palette, Search, Shield, Smartphone, Type } from "lucide-react";
import { requestDemo, startForFree } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const brandHub: PageContent = {
  meta: {
    title: "Brand Hub: Brand Asset Management for Marketing Teams",
    description:
      "Slate’s Brand Hub keeps fonts, colors, logos, templates, presets, and licensed audio in one place and applies them automatically in every post your team makes.",
  },
  hero: {
    title: "Your brand, loaded into every edit.",
    intro:
      "Brand Hub is where your brand lives in Slate. Fonts, colors, logos, graphics, templates, presets, and licensed audio, managed by the people who own the brand and applied automatically to every project the team creates, on web and in the Slate mobile app (iOS and Android).",
    mobileImage: "1792622882-04-brand-hub-thumbnail.webp",
    image: "1792622904-04-brand-hub-hero.webp",
  },
  sections: [
    {
      type: "features",
      title: "Features",
      ratio: "6 / 5",
      items: [
        {
          title: "Fonts, colors, and text presets",
          text: "Upload your brand fonts, add unlimited colors by HEX code, and save text styles with outlines, shadows, and highlights as presets. Define them once; every project on web and mobile starts with them loaded.",
          image: "1791748997-01-brand-hub-fonts-colors-presets.webp",
          alt: "Brand Hub: Fonts, colors, and text presets",
        },
        {
          title: "AI that edits within your brand rules",
          text: "Rio pulls its fonts, presets, and assets from your Brand Hub, so an AI edit looks like the rest of your team’s work. Brand guardrails apply to Rio the same as to everyone else.",
          image: "1793399577-rio-mana-brand-hub-corrected.webp",
          alt: "Rio applying the MANA brand system inside Brand Hub",
          button: startForFree,
          isDark: true,
        },
        {
          title: "Graphics, overlays, and animated overlays",
          text: "Logos, lower thirds, frames, score bugs, and motion overlays, uploaded once and available to everyone. Static or animated, they drop onto any photo or video in a tap.",
          image: "1791748996-02-brand-hub-graphics-overlays.webp",
          alt: "Brand Hub: Graphics, overlays, and animated overlays",
          button: startForFree,
        },
        {
          title: "PSD templates with locked layers",
          text: "Turn designer-built PSDs into templates the whole team can fill. Swap the photo, the name, and the score; the parts that make it your brand stay locked.",
          image: "1791748996-03-brand-hub-locked-templates.webp",
          alt: "Brand Hub: PSD templates with locked layers",
        },
        {
          title: "Backgrounds, intros, and outros",
          text: "Branded backgrounds for reposts and stories, intro and outro cards for every video. The pieces that make a post look finished, without opening a design tool.",
          image: "1791748996-04-brand-hub-backgrounds-intros-outros.webp",
          alt: "Brand Hub: Backgrounds, intros, and outros",
          button: requestDemo,
        },
        {
          title: "Licensed music and your own audio",
          text: "Browse Slate’s library of licensed music and sound effects, cleared for digital use, or upload the tracks your brand owns. No more guessing what’s safe to post.",
          image: "1791748996-05-brand-hub-licensed-brand-audio.webp",
          alt: "Brand Hub: Licensed music and your own audio",
        },
        {
          title: "Multiple Brand Hubs",
          text: "Run several brands, properties, or clients from one account, each with its own assets, templates, and users. Agencies and multi-brand teams keep every workspace separate and every team on the right brand.",
          image: "1791749392-mana-global-brand-hub-selector.webp",
          alt: "Brand Hub: Multiple Brand Hubs",
          button: startForFree,
        },
        {
          title: "Roles and permissions",
          text: "Four permission levels decide who can add to the Brand Hub and who can only create from it. Designers set the system; everyone else creates inside it.",
          image: "1791748996-07-brand-hub-roles-permissions.webp",
          alt: "Brand Hub: Roles and permissions",
        },
      ],
    },
    {
      type: "abilities",
      title: "Everything you need to stay on brand",
      items: [
        { icon: FolderOpen, text: "Collections for campaigns and events" },
        { icon: Search, text: "Search terms on every asset" },
        { icon: Frame, text: "Safe zones for every platform" },
        { icon: Palette, text: "Unlimited HEX colors" },
        { icon: Type, text: "Custom font uploads" },
        { icon: FileImage, text: "SVG, PNG, and animated overlay support" },
        { icon: Shield, text: "Multi-factor authentication" },
        { icon: Smartphone, text: "Same Brand Hub on web and iOS" },
      ],
    },
    { type: "testimonials", button: startForFree },
    {
      type: "makeItTogether",
      text: "Brand Hub is the single source of truth your whole team creates from. Designers maintain it, social creates with it, and leadership stops asking for a brand check on every post.",
    },
    {
      type: "questions",
      title: "More about Brand Hub",
      items: [
        {
          question: "What is Brand Hub?",
          answer:
            "Brand Hub is where your brand lives in Slate: fonts, colors, logos, graphics, overlays, backgrounds, templates, text presets, and licensed audio, managed in one place and loaded automatically into every project your team creates on web and mobile.",
        },
        {
          question: "Who is Brand Hub for?",
          answer:
            "Brand and design leads who own how the brand looks, and social teams who need to create on it every day without a review on every post. It’s used by single-brand social teams, leagues and media groups with many properties, agencies with many clients, and universities with many departments.",
        },
        {
          question: "Is Brand Hub a DAM like Bynder or Frontify?",
          answer:
            "No, and it doesn’t need to be. A DAM stores and governs approved assets; Brand Hub is the working brand system inside the editor your team actually creates in: fonts, presets, templates, and audio applied automatically to every project. Many teams run both, with Slate connected to their asset source such as PhotoShelter or Getty Images.",
        },
        {
          question: "Who can edit the Brand Hub?",
          answer:
            "Whoever you choose. Slate has four permission levels, so designers and brand owners can manage assets while the rest of the team creates from them without being able to change them.",
        },
        {
          question: "Can we run more than one brand?",
          answer:
            "Yes. Multiple Brand Hubs let agencies, leagues, media groups, and multi-brand companies keep each brand, client, or property in its own workspace with its own assets, templates, and users.",
        },
        {
          question: "How do brand guardrails work?",
          answer:
            "Templates lock the layers that define your brand and leave editable the ones that change post to post. Text presets, colors, and fonts are picked from the approved set rather than typed in. The result is speed without a manual brand check.",
        },
        {
          question: "Does Brand Hub work on mobile?",
          answer:
            "Yes. The same fonts, presets, templates, and assets are available in the Slate mobile app (iOS and Android), so content made at an event looks the same as content made at a desk.",
        },
        {
          question: "How is Brand Hub different from a Canva brand kit?",
          answer:
            "A brand kit is a suggestion; anyone can override it. Brand Hub is the system your team actually creates inside: locked template layers, approved presets, a licensed audio library, and permission levels that keep the brand in the hands of the people who own it.",
        },
        {
          question: "Does Rio follow the Brand Hub?",
          answer:
            "Yes. Rio edits inside your brand system: it applies your fonts, caption presets, safe zones, and approved assets automatically, with nothing to configure per edit.",
        },
      ],
    },
  ],
};
