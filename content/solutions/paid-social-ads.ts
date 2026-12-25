import { startForFree } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const paidSocialAds: PageContent = {
  meta: {
    title: "Paid Social Ad Creative at Scale | Slate",
    description:
      "Ad creative variations from one designer-built template: every placement size, headline, and market, with brand elements locked. Video ads cut in-house.",
  },
  hero: {
    title: "More ad variations from footage you already have",
    intro:
      "Produce ad creative at the volume performance teams need without a design request per variation. One locked template becomes every placement size, every headline test, and every market’s language. Video ads get cut, captioned, and reframed in the same editor your organic team uses.",
    image: "1791904871-00-paid-social-ads-a11c60.webp",
  },
  sections: [
    { type: "video", video: { id: "uGeySVjGEESa8vL2IaqoNicMHRxFg3Xo", poster: "/images/video-uGeySVjGEESa8vL2-9db1c9.jpg", width: 1920, height: 1080 } },
    {
      type: "features",
      title: "How Slate does it",
      items: [
        {
          title: "Ask Rio to repurpose video as an ad, with variations",
          text: "“Make a 15-second vertical version with captions.” Rio edits your real footage on a real timeline, in your brand.",
          image: "1793401163-rio-paid-social-variations.webp",
          button: startForFree,
          isDark: true,
        },
        {
          title: "Repurpose organic social to ad creative",
          text: "Take the raw content and projects the organic social team is working on and quickly drop in ad-friendly calls to action. Make endless variations using AI.",
          image: "1791904882-03-paid-social-ads.webp",
        },
        {
          title: "One template, every placement",
          text: "Build the ad once in a locked template and fill feed, story, vertical, and custom sizes in minutes instead of a design round per size.",
          image: "1791904871-01-paid-social-ads.webp",
          button: startForFree,
        },
        {
          title: "Variations without drift",
          text: "Swap headlines, offers, and imagery across dozens of versions while logos, type, and layout stay exactly where brand put them.",
          image: "1791904871-02-paid-social-ads.webp",
        },
      ],
    },
    { type: "testimonials", button: startForFree },
    { type: "customerStory", slug: "burtons-shortcut-to-faster-smoother-social-content" },
    {
      type: "questions",
      title: "More on paid social ads with Slate",
      items: [
        {
          question: "How do teams make paid social creative in Slate?",
          answer:
            "Designers build the ad as a locked template. Performance marketers fill it with each headline, offer, image, or language, export every placement size, and upload to the ads platform. Video ads are cut, captioned, and reframed in Creation Studio.",
        },
        {
          question: "Does Slate run or report on ads?",
          answer:
            "No. Slate makes the creative. Media buying, testing, and reporting stay in your ads platform. What Slate changes is how fast and how consistently the variations get made.",
        },
        {
          question: "Can paid creative stay on brand across agencies and regions?",
          answer:
            "Yes. Templates lock the brand layers, presets replace freehand styling, and permission levels decide who can change the system versus who can only fill it.",
        },
        {
          question: "Is the music licensed for ads?",
          answer: "Slate’s library is licensed for digital use. Check the terms for your specific paid placement, or upload tracks your brand already owns.",
        },
      ],
    },
  ],
};
