import { FileType, GalleryHorizontal, Image, Layers, Lock, Ruler, Smartphone, Type } from "lucide-react";
import { requestDemo, startForFree } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const brandedTemplates: PageContent = {
  meta: {
    title: "Branded Templates: Locked PSD Templates for Teams | Slate",
    description:
      "Turn designer-built PSDs into templates your social team fills in seconds. Lock brand layers, swap photos and text, export for every platform on web and iOS.",
  },
  hero: {
    title: "Design it once. Let the whole team fill it.",
    intro:
      "Branded Templates turn the PSDs your designers already make into layouts anyone on the team can fill. Lock the layers that define your brand, leave editable the ones that change, and ship game-day graphics, announcements, and videos without a design request or a review on every post.",
    mobileImage: "1792624800-07-branded-templates-thumbnail.webp",
    image: "1792624820-07-branded-templates-hero.webp",
  },
  sections: [
    {
      type: "features",
      title: "Features",
      ratio: "6 / 5",
      items: [
        {
          title: "Built from the PSDs your designers already make",
          text: "Upload a layered Photoshop file and it becomes a template in Slate. No rebuilding in a new tool, no simplified version of the real design.",
          image: "1791779310-01-templates-psd-import.webp",
        },
        {
          title: "Lock what matters, free what changes",
          text: "Designers decide which layers stay fixed and which the team can edit: the logo and layout stay put, the photo, headline, and score swap out. Brand consistency without a review step.",
          image: "1791779310-02-templates-locked-and-editable-layers.webp",
          button: startForFree,
        },
        {
          title: "Swappable layers for every variation",
          text: "Game day, matchup, quote card, sale, announcement. Set up the layer options once and the team picks the right variation instead of asking for a new file.",
          image: "1791779311-03-templates-layer-swaps.webp",
        },
        {
          title: "Fill a template on web or phone",
          text: "Open the template, drop in the media, type the text, export. Works the same in the browser and in the Slate mobile app, so the post can go out from the arena or the office.",
          image: "1791779310-04-templates-web-and-mobile.webp",
          button: requestDemo,
        },
        {
          title: "Templates that work with video",
          text: "Templates aren’t only for stills. Drop a clip into a video template and it picks up the overlay, caption style, and intro and outro your brand uses.",
          image: "1791779311-05-templates-video-templates.webp",
        },
        {
          title: "Carousels and custom sizes",
          text: "Templates for stories, feed, carousels, custom-sized boards, and the email headers and thumbnails that live outside social. One brand system, every format your channels need.",
          image: "1791779310-06-templates-every-format.webp",
          button: startForFree,
        },
        {
          title: "Ask Rio to edit a video with your templates",
          text: "Ask Rio for a cut and it lands with your fonts, presets, overlays, and caption style already applied from Brand Hub. The brand system does the brand work; Rio does the cutting.",
          image: "1793399627-rio-la-kings-templates-corrected.webp",
          alt: "Rio filling an LA Kings template",
          button: startForFree,
          isDark: true,
          isWide: true,
        },
      ],
    },
    {
      type: "abilities",
      title: "Everything you need to templatize",
      items: [
        { icon: FileType, text: "PSD import with layer support" },
        { icon: Lock, text: "Locked and editable layers" },
        { icon: Layers, text: "Swappable layer options" },
        { icon: Image, text: "Smart photo and video slots" },
        { icon: Type, text: "Brand fonts and text presets" },
        { icon: GalleryHorizontal, text: "Carousel and multi-slide templates" },
        { icon: Ruler, text: "Custom dimensions" },
        { icon: Smartphone, text: "Same templates on web and iOS" },
      ],
    },
    { type: "testimonials", button: startForFree },
    {
      type: "makeItTogether",
      text: "Designers build the system. Social fills it in. Nobody waits on a file, and nobody ships something off-brand. That’s the deal templates make between the two teams.",
    },
    {
      type: "questions",
      title: "More about Branded Templates",
      items: [
        {
          question: "What are Branded Templates?",
          answer:
            "Branded Templates are designer-built layouts, imported from Photoshop, that your whole team can fill in Slate. Designers lock the layers that define the brand; social swaps the photo, the text, and the data and exports in seconds.",
        },
        {
          question: "Who are Branded Templates for?",
          answer:
            "Designers who are tired of being the bottleneck, and social teams who are tired of waiting on them. One designer sets up the system; coordinators, interns, reporters, and regional teams fill it. Sports clubs, newsrooms, agencies, consumer brands, and universities use templates for exactly this handoff.",
        },
        {
          question: "Do I need Photoshop to make a template?",
          answer:
            "A designer creates the template as a layered PSD and uploads it to the Brand Hub. After that, nobody on the team needs Photoshop; they fill the template in Slate on web or iOS.",
        },
        {
          question: "What can the team change in a template?",
          answer:
            "Only what the designer leaves editable: typically the photo or video, headline, names, numbers, and any layer set up with swappable options. Logos, layout, and brand elements stay locked.",
        },
        {
          question: "Do templates work for video?",
          answer: "Yes. A video template applies your overlays, caption style, and intro and outro cards to any clip dropped into it.",
        },
        {
          question: "Can templates be used on mobile?",
          answer:
            "Yes. Every template in your Brand Hub is available in the Slate mobile app (iOS and Android), so the same game-day graphic can be made courtside or at a desk.",
        },
        {
          question: "How is this different from Canva templates?",
          answer:
            "Canva templates are editable by anyone, in every layer. Slate templates come from your designers’ own PSDs, with brand layers locked, and live in a shared Brand Hub with permissions, so the brand stays in the hands of the people who own it.",
        },
      ],
    },
  ],
};
