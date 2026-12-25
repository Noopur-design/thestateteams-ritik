import { requestDemo, startForFree } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const brandedSocialGraphics: PageContent = {
  meta: {
    title: "Branded Social Graphics: Carousels, Thumbnails | Slate",
    description:
      "Connected carousels, YouTube thumbnails, matchup graphics, and quote cards from designer-built templates with the brand locked. On web and phone, every ratio.",
  },
  hero: {
    title: "Carousels, thumbnails, matchups, quote cards. Designed once, filled by the whole team.",
    intro:
      "The graphics a social team ships every week: connected carousels, YouTube thumbnails, matchup and score graphics, quote cards, Reels covers. Designers build each one once as a locked template from their own PSD; everyone else fills it in seconds on web or phone, in every ratio the platforms need. The graphics come out on brand because the brand is locked, not because someone checked.",
    image: "1793642226-01-connected-carousel-hero-71438a.webp",
  },
  sections: [
    { type: "video", video: { id: "28CfC00zTiPtYelLQZ22CRKi9LQSWIQGL", poster: "/images/video-28CfC00zTiPtYelL-caef65.jpg", width: 2048, height: 1152 } },
    {
      type: "features",
      title: "What teams make",
      items: [
        {
          title: "Connected carousels",
          text: "Build a swipe-through where one piece of art runs across every slide, with text and logos placed per frame, and export the set sized for the feed. No slicing in Photoshop, no misaligned seams.",
          image: "1793642226-01-connected-carousel-hero.webp",
        },
        {
          title: "YouTube thumbnails",
          text: "Cut-out subject, bold title, brand frame, exported at 1280×720 from a template your designer built once. Teams that used to make these in Figma make them in Slate in a minute.",
          image: "1793642264-02-youtube-thumbnail-template.webp",
          button: startForFree,
        },
        {
          title: "Matchups, scores, and game-day graphics",
          text: "Lineups, final scores, standings, player milestones. Sponsor marks locked, photo and numbers open, filled from the phone between plays.",
          image: "1792624820-07-branded-templates-hero.webp",
        },
        {
          title: "Quote cards and announcements",
          text: "The exec quote, the hire, the launch, the earnings line. A layered PSD with the type and layout locked; the team changes the words and the headshot.",
          image: "1791748996-00-brand-hub-mana-hero.webp",
          button: requestDemo,
        },
        {
          title: "Reels covers, Story graphics, and every ratio",
          text: "4:5 feed, 9:16 Story, 3:4 grid, 1:1, and custom boards from the same source, with platform safe zones so nothing sits under a button.",
          image: "1792003236-03-branded-social-graphics.webp",
          alt: "Story 9:16, feed 4:5, and landscape 16:9 formats from one template",
        },
        {
          title: "Remove a background, relight a shot, done.",
          text: "Slate’s AI image tools cut a subject out of a photo, relight it with Studio Light or Sunlight, and drop it onto the template. The retouching step that used to need a designer, inside the template.",
          image: "1792003241-04-branded-social-graphics.webp",
          alt: "Brand Hub fonts, colors, and text presets applied to a vertical post",
          button: startForFree,
          isDark: true,
        },
      ],
    },
    { type: "testimonials", button: startForFree },
    { type: "customerStory", slug: "burtons-shortcut-to-faster-smoother-social-content" },
    {
      type: "questions",
      title: "More on branded social graphics",
      items: [
        {
          question: "What kinds of social graphics do teams make in Slate?",
          answer:
            "Connected carousels, YouTube thumbnails, matchup and score graphics, quote cards and announcement graphics, Reels covers, Story graphics, and custom boards. Each one starts as a template a designer built from their own PSD, and the team fills it on web or in the Slate mobile app.",
        },
        {
          question: "How do connected carousels work?",
          answer:
            "Design the carousel as one wide artwork in Slate’s carousel template, place text and logos per slide, and export the set as individual slides sized for the platform with the artwork continuous across the seams.",
        },
        {
          question: "Can I make YouTube thumbnails?",
          answer:
            "Yes. Build a thumbnail template at 1280×720 with the subject cut-out, title, and brand frame as layers. The team swaps the photo and the title; the AI background removal handles the cut-out.",
        },
        {
          question: "Do I need Photoshop?",
          answer:
            "Your designer uses Photoshop once, to build the template. Nobody else does. Everyone on the team fills templates in Slate, and the brand layers stay locked.",
        },
        {
          question: "How is this different from making graphics in Canva?",
          answer:
            "Canva templates are editable in every layer by anyone, which is how brands drift. Slate templates come from your designers’ own PSDs with the brand layers locked, live in a shared Brand Hub with permissions, and sit next to your video editor and media library.",
        },
      ],
    },
  ],
};
