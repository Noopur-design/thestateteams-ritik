import { talkToSales } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const consumerBrands: PageContent = {
  meta: {
    title: "Slate for Consumer Brands: On-Brand Social at Scale | Slate",
    description:
      "Launches in every format from one template, retail and field teams on brand, creator content cleared. Used by Amazon, HOKA, Kroger, Burton, and Vail Resorts.",
  },
  hero: {
    image: "1792016215-mk-2-gwnagjqeauo-unsplash.webp",
    intro:
      "Consumer brands and retailers like Amazon, HOKA, Kroger, Burton, Sierra Nevada, Vail Resorts, and JD Sports run social through Slate for the same reason: one team feeds a dozen channels, several regions, retail partners, and agencies, and the calendar never shrinks. Slate puts the brand system inside the creation tool, so launches ship in every format from one template, field and store teams post on brand, creator content runs cleared, and the AI edits what you shot without inventing a frame.",
  },
  sections: [
    { type: "video", video: { id: "7fQWwmCtke8Hvy8022hlALXIfKYFSjEZe", poster: "/images/video-7fQWwmCtke8Hvy80-517fdb.jpg", width: 1920, height: 1080 } },
    {
      type: "features",
      title: "How Slate does it",
      items: [
        {
          title: "Launches and seasonal campaigns in every format",
          text: "Drop the campaign imagery in and get the feed post, the story, the carousel, the Reels cover, and the retailer version out of one locked template. Five to seven assets per campaign, from one place.",
          image: "1792638763-00-consumer-brands.webp",
        },
        {
          title: "Creator and UGC content, branded and cleared",
          text: "Bring in creator footage and reposts, add your overlays and captions, swap in a track from the licensed library, and it’s ready to run on your channels. The authenticity stays; the legal exposure doesn’t.",
          image: "1791501181-captions.webp",
          button: talkToSales,
        },
        {
          title: "Retail, resort, dealer, and regional teams post on brand",
          text: "Give the field creator access to the Brand Hub and they make local content that still looks like the brand. Store openings, resort conditions, regional promos, without a request to the central team and without the drift.",
          image: "1792624713-02-consumer-brands.webp",
        },
        {
          title: "Activations and events, content out the same day",
          text: "Festival booths, tasting rooms, pop-ups, sponsored moments: shot on a phone, finished in the Slate app, posted while the crowd is still there.",
          image: "1792624732-03-consumer-brands.webp",
        },
        {
          title: "Ask Rio to make the ad",
          text: "“Chop this down for Reels and center every speaker.” Rio edits your real footage on a real timeline, in your brand.",
          image: "1793223884-rio-header.webp",
          alt: "Rio turning three interviews into a 60-second Reel on an editable timeline",
          button: talkToSales,
          isDark: true,
          isWide: true,
        },
      ],
    },
    {
      type: "testimonials",
      ids: ["julia-green", "julia-stern", "michael-schwartz", "jay-rodriguez", "ryan-carney", "kyndal-poore", "emma-kramer"],
      button: talkToSales,
    },
    { type: "customerStory", slug: "burtons-shortcut-to-faster-smoother-social-content" },
    {
      type: "questions",
      title: "More on Slate for consumer brands",
      items: [
        {
          question: "Why do consumer brands and retailers use Slate?",
          answer:
            "Because one social team feeds a dozen channels, several regions, retail partners, and a couple of agencies, and the calendar doesn’t shrink when the team does. Slate puts the brand system inside the creation tool so more people can make more content that still looks like the brand. Amazon, HOKA, Kroger, Burton, Sierra Nevada, Vail Resorts, and JD Sports run it this way.",
        },
        {
          question: "How does it work with our agencies?",
          answer:
            "Give the agency creator access to your Brand Hub. They create inside your templates and presets, you review the live project, and nothing ships off brand or outside your asset library. When the agency changes, the brand system stays with you.",
        },
        {
          question: "Does it replace Canva and CapCut?",
          answer:
            "For social content, that’s how teams use it: one tool with locked brand templates, a real video editor, licensed music, and shared review, instead of two consumer apps with none of those. Teams describe it as CapCut, but branded and more detailed.",
        },
        {
          question: "How does Slate handle brand compliance?",
          answer:
            "Templates lock brand layers, presets replace freehand styling, safe zones keep key elements visible, and the audio library is licensed for brand use. Permissions decide who can change the system.",
        },
        {
          question: "Does Slate generate AI content?",
          answer:
            "No. Slate’s AI, including Rio, edits the footage and photos you already have. It does not generate footage, b-roll, or avatars, which is why brands with strict AI policies have approved it for editing.",
        },
        {
          question: "Can regional, retail, or field teams use it?",
          answer: "Yes. Give them creator access to the Brand Hub and they produce from templates and presets without being able to change the brand.",
        },
      ],
    },
  ],
};
