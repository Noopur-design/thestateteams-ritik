import { ArrowLeftRight, DiamondPlus, Download, EighthNotes, Film, Layers, LayoutTemplate, Scissors, SlidersHorizontal, Sparkles } from "lucide-react";
import { requestDemo, startForFree } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const creationStudio: PageContent = {
  meta: {
    title: "Creation Studio: Social Video & Graphics Editor | Slate",
    description:
      "Creation Studio is Slate’s video and image editor for marketing teams, on web and iOS. Cut, design, caption, reframe, and export on brand. Free to try.",
  },
  hero: {
    title: "The fast, uncomplicated editor for content teams.",
    intro:
      "Creation Studio is Slate’s video and image editor for marketing teams, in the browser and in the Slate mobile app (iOS and Android). Cut video, design graphics, caption, reframe, and export for every platform, with your brand loaded, AI tools for the tedious parts built in, and Rio ready to make the first cut.",
    mobileImage: "1792621495-02-creation-studio-thumbnail.webp",
    image: "1792621577-02-creation-studio-hero.webp",
  },
  sections: [
    {
      type: "mediaText",
      title: "Your brand, already loaded.",
      eyebrow: "Inside your brand system",
      mediaSide: "right",
      image: "1791501729-brand-baked-in-pistons.webp",
      text: [
        "Open a project and your fonts, colors, text presets, overlays, safe zones, and licensed music are already there. Locked template layers stay locked; the parts that change post to post stay open.",
        "Anyone on the team makes something on-brand without opening a design tool or waiting on a designer.",
      ],
      button: startForFree,
    },
    {
      type: "mediaText",
      title: "Ask for the edit. Rio makes it.",
      eyebrow: "Rio, built in",
      mediaSide: "left",
      image: "1789153106-video-editor-feature-6.webp",
      text: [
        "Describe what you want and Rio cuts it from your footage, on your timeline, in your brand. Find the moments, cut to length, caption in your style, reframe for vertical.",
        "A first cut you finish, not a file you fix. It doesn’t generate video. It edits yours.",
      ],
    },
    {
      type: "mediaText",
      title: "Every format social needs, in one place.",
      eyebrow: "Video and image, one editor",
      mediaSide: "right",
      image: "1791496436-safe-zones-mint-2000x1667.webp",
      text: [
        "Vertical video for Reels and TikTok. A carousel for the feed. A game-day graphic, a quote card, a Story, a YouTube thumbnail. Video on a timeline, stills on a canvas, both in the same project with the same brand kit.",
        "Export sized for every platform, from the browser or the Slate mobile app.",
      ],
      button: requestDemo,
    },
    {
      type: "features",
      title: "Features",
      ratio: "6 / 5",
      items: [
        {
          title: "Carousels, image editing, and templates",
          text: "Static posts, carousels, and game-day graphics on a canvas, built from the PSD templates your designers already make. Swap the photo, the name, and the score; the brand stays locked. Same workspace as video, on web and mobile.",
          video: { id: "zYpHitxQKkjVTNViYW30001Wt9Fc3jZlL1", poster: "/images/video-zYpHitxQKkjVTNVi-f37d6e.jpg", width: 447, height: 782 },
        },
        {
          title: "Auto captions, translations, and SRTs",
          text: "AI auto-captions in your brand’s caption style, translated into any market’s language in a click, with SRT files you can download and edit alongside the video.",
          image: "1791501181-captions.webp",
          alt: "Creation Studio: Auto captions, translations, and SRTs",
          button: startForFree,
        },
        {
          title: "AI cleanup: reframe, object removal, audio.",
          text: "Remove a background from a photo or a video. Erase a logo or an object. Strip background noise from the audio. One click each, inside the project, no separate app.",
          image: "1791498953-screenshot-2026-10-08-at-3-31-05-pm.webp",
          alt: "Creation Studio: AI cleanup: reframe, object removal, audio.",
        },
        {
          title: "A mobile app pressure tested by the world's biggest events",
          text: "From the Super Bowl to the Oscars to Coachella, the biggest brands in the world use the Slate app at their biggest tentpole events to crush their real-time coverage.",
          image: "1791566660-mobile-events-closeup.webp",
          alt: "Creation Studio: A mobile app pressure tested by the world's biggest events",
          button: requestDemo,
        },
        {
          title: "Get feedback in the same place you edit",
          text: "Leave comments on the exact frame, set the status, external sharelinks, and hand off a draft without the working file ever leaving Slate.",
          image: "1791565393-collaboration-module.webp",
          alt: "Creation Studio: Get feedback in the same place you edit",
        },
        {
          title: "Edit video, by asking",
          text: "Rio is Slate’s AI video editing assistant for social teams. Edit your footage by asking.",
          image: "1793223884-rio-header.webp",
          alt: "Rio turning three interviews into a 60-second Reel on an editable timeline",
          button: startForFree,
          isDark: true,
        },
      ],
    },
    {
      type: "abilities",
      title: "Everything you need to create.",
      items: [
        { icon: Film, text: "Timeline video editing: trim, split, layer" },
        { icon: EighthNotes, text: "Licensed music library" },
        { icon: Sparkles, text: "AI background removal for photos and video" },
        { icon: LayoutTemplate, text: "Branded templates with swappable layers" },
        { icon: Sparkles, text: "AI logo and object removal" },
        { icon: Scissors, text: "Cutouts with outlines" },
        { icon: Sparkles, text: "AI extend background" },
        { icon: Layers, text: "Media overlays and stacked layers" },
        { icon: Sparkles, text: "AI reframe for every platform" },
        { icon: ArrowLeftRight, text: "Transitions" },
        { icon: Sparkles, text: "Remove background audio noise" },
        { icon: SlidersHorizontal, text: "Filters and LUTs" },
        { icon: Sparkles, text: "AI captions and translation" },
        { icon: Sparkles, text: "AI long to short" },
        { icon: Download, text: "Platform-ready exports: every size and format, SRTs included" },
        { icon: DiamondPlus, text: "Keyframing (coming soon)" },
      ],
    },
    { type: "testimonials", button: startForFree },
    {
      type: "makeItTogether",
      text: "Every project is shared with your team by default. Leave timestamped comments on a video, hand off a draft, and keep the feedback in the project instead of scattered across Slack, email, and text. Built for teams of two and newsrooms of 150.",
    },
    {
      type: "questions",
      title: "More about Creation Studio",
      items: [
        {
          question: "What is Creation Studio?",
          answer:
            "Creation Studio is Slate’s video and image editor for social media teams, available in the browser and in the Slate iOS app. It covers cutting video, designing graphics, captioning, reframing, and exporting for every platform, with your brand’s fonts, colors, templates, and music already loaded.",
        },
        {
          question: "Who is Creation Studio for?",
          answer:
            "Social media managers and the people around them: heads of social, content coordinators, designers who build the system, and the interns, reporters, and field staff who create inside it. Teams at brands, sports and entertainment organizations, media companies, agencies, and universities who publish daily and can’t route every post through a design queue.",
        },
        {
          question: "Do I need to know how to edit video?",
          answer:
            "No. Creation Studio is built for the whole social team, not just the editor. Templates, brand presets, and one-tap captions mean a non-designer can produce something on-brand on their first try, and experienced editors get a real timeline with layers, transitions, filters, and audio controls.",
        },
        {
          question: "Can I edit both video and images?",
          answer:
            "Yes. Video projects open on a timeline; image projects open on a canvas. Both pull from the same brand kit, templates, and media library, and both export from the same place.",
        },
        {
          question: "Does Creation Studio work on mobile?",
          answer:
            "Yes. The Slate mobile app (iOS and Android) gives your team the same brand kit, templates, and captions on the phone, so content can be made from the sideline, the event floor, or the office.",
        },
        {
          question: "How does it keep content on brand?",
          answer:
            "Your Brand Hub is loaded into every project: approved fonts, colors, logos, safe zones, templates, and a licensed music library. Locked elements stay locked, so speed never costs you consistency.",
        },
        {
          question: "How is Creation Studio different from CapCut or Canva?",
          answer:
            "CapCut and Canva are consumer tools your team uses one person at a time, with no brand controls and no shared workspace. Creation Studio is built for teams: brand guardrails enforced in every project, shared projects with timestamped feedback, a licensed music library cleared for brand use, and a Media Hub everyone pulls from.",
        },
        {
          question: "Is there AI in Creation Studio?",
          answer:
            "Yes, two kinds. Utility AI like auto-captions, translation, audio denoise, and background removal is built into the editor. And Rio, Slate’s editing assistant, can make a first cut from your footage when you describe what you want. It edits your footage; it never generates fake footage.",
        },
        {
          question: "What can I export?",
          answer:
            "MP4 video and PNG images, sized for every platform, and a direct push to Sprout Social for scheduling. Export from the browser or from the mobile app.",
        },
      ],
    },
  ],
};
