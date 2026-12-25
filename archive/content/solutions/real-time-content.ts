import { startForFree } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const realTimeContent: PageContent = {
  meta: {
    title: "Real-Time Social Content for Game Day & Live Events | Slate",
    description:
      "Publish branded clips and graphics from the venue while it’s happening. Templates, captions, and your brand kit on the phone, for game day and live events.",
  },
  hero: {
    title: "Post it while it’s still happening.",
    intro:
      "Game day, show night, breaking news. Slate puts your templates, captions, and brand kit on the phone and in the browser so the post goes out from the venue, not after it. The whole crew creates from one brand hub; the feed looks like one team made it.",
    image: "1792621973-real-time-vanity-fair-dark-2123c9.webp",
  },
  sections: [
    { type: "video", video: { id: "ErqRwiVCVyPuPV23IYsZHGu6Ib7TONJS", poster: "/images/video-ErqRwiVCVyPuPV23-c904fb.jpg", width: 1920, height: 1080 } },
    {
      type: "features",
      title: "How Slate does it",
      items: [
        {
          title: "Create from the ground",
          text: "The Slate mobile app carries your templates, presets, captions, and media. Shoot it, fill it, post it, courtside or side-stage.",
          image: "1791898858-e0bntbdicsf91s2doz3ftwnle4.webp",
        },
        {
          title: "A template for every moment",
          text: "Lineups, scores, final, doors open, headliner. Designed once, filled in seconds between plays or sets.",
          image: "1791913196-02-real-time-content.webp",
          button: startForFree,
        },
        {
          title: "One library for the whole crew",
          text: "Media can flow into your Slate creation studio in real time thorugh integrations and direct uploads so everyone has access to edit quickly.",
          image: "1791913203-03-real-time-content.webp",
        },
        {
          title: "Ask Rio to edit the footage",
          text: "“Pull the three best answers and make them vertical.” Rio edits your real-time footage on an editable timeline, in your brand.",
          image: "1793223884-rio-header.webp",
          alt: "Rio turning interviews into a 60-second Reel",
          button: startForFree,
          isDark: true,
        },
      ],
    },
    {
      type: "testimonials",
      ids: ["erwan-cotard", "oliver-lemarchand", "michael-schwartz", "nicole-cabral", "ella-cornett", "martha-veltri"],
      button: startForFree,
    },
    { type: "customerStory", slug: "burtons-shortcut-to-faster-smoother-social-content" },
    {
      type: "questions",
      title: "More on real-time content with Slate",
      items: [
        {
          question: "How do teams post from a live event with Slate?",
          answer:
            "The Slate mobile app carries your Brand Hub: templates, text and caption presets, overlays, and the shared media library. Shoot or pull the clip, fill the template, caption it, check the safe zone, export. Minutes, not hours.",
        },
        {
          question: "Can multiple people create during one event?",
          answer: "Yes. Everyone creates from the same Brand Hub with their own permission level, so a crew of five produces one consistent feed.",
        },
        {
          question: "How do sponsor graphics stay correct under pressure?",
          answer: "Lock them in templates. Sponsor logos, placement, and sizing stay fixed; the team only touches what’s meant to change.",
        },
        { question: "Does it work without a laptop?", answer: "Yes. Many teams run game night or show night entirely from phones with the Slate mobile app." },
      ],
    },
  ],
};
