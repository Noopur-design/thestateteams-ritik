import { talkToSales } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const agencies: PageContent = {
  meta: {
    title: "Slate for Agencies: Multi-Brand Social Content Platform",
    description:
      "A Brand Hub per client, new clients live in a day from their PSDs, review by link with no seats. The social content platform agencies build retainers on.",
  },
  hero: {
    image: "1792016214-vitaly-gariev-ru1_dcersns-unsplash.webp",
    intro:
      "GSD&M, SPORTFIVE, MikeWorldWide, and Sport Design Australia run client work through Slate. Each client gets its own Brand Hub, templates, and users; junior staff ship work that looks like the creative director made it; clients review the live project by link with no seat and no export. One tool in place of Canva, CapCut, Premiere, and Frame.io, and a better client experience than any of them.",
  },
  sections: [
    {
      type: "features",
      title: "How Slate does it",
      items: [
        {
          title: "Build the client’s brand system, then hand them the keys",
          text: "Set up a client’s Brand Hub once: fonts, colors, logo rules, presets, templates from their PSDs. Your team creates in it, the client’s team creates in it, and nobody can drift. It’s the deliverable that makes you the agency they can’t leave.",
          image: "1792639624-00-agencies.webp",
        },
        {
          title: "Clients review by link. No seat, no export.",
          text: "Send the live project. The client comments on the exact frame in the browser, the editor fixes it in place, and nobody re-uploads to a review tool. The feedback loop leaves email and the group chat.",
          image: "1792639683-03-agencies.webp",
          button: talkToSales,
        },
        {
          title: "Tentpole campaign activations, at volume",
          text: "Super Bowl week, a product launch, a seasonal push: dozens of assets across placements and markets from one locked campaign template, with real-time content from the activation itself made on the phone. The campaign system ships before the campaign does.",
          image: "1792639698-02-agencies.webp",
        },
        {
          title: "Ask Rio for the first cut.",
          text: "“Cut this into five clips for Reels in the client’s style.” Rio edits real footage on a real timeline, in each client’s brand.",
          image: "1793223884-rio-header.webp",
          alt: "Rio turning three interviews into a 60-second Reel on an editable timeline",
          button: talkToSales,
          isDark: true,
        },
      ],
    },
    { type: "testimonials", ids: ["madeline-stone", "harry-mcintire", "carolyn-lasky"], button: talkToSales },
    {
      type: "questions",
      title: "More on Slate for agencies",
      items: [
        {
          question: "Why do agencies use Slate?",
          answer:
            "Agencies manage many brands with few hands and no margin for an off-brand post. Slate gives each client its own Brand Hub, templates, and presets, keeps review inside the project, and replaces the Canva, CapCut, and Premiere mix with one tool the team and the client both trust. GSD&M, SPORTFIVE, MikeWorldWide, and Sport Design Australia run client work through it.",
        },
        {
          question: "How do agencies price Slate into a retainer?",
          answer:
            "Most package it as part of the social or content retainer, since the client gets a faster, more consistent feed and a better review experience out of it. Some sports-marketing agencies sell Slate-powered game-day services to clubs. Talk to us about partner terms.",
        },
        {
          question: "Do clients need seats to review work?",
          answer:
            "No. Clients review the live project by link in the browser, comment on the exact frame, and approve, without a Slate seat and without an export. Add them as a Viewer if they want ongoing access.",
        },
        {
          question: "Can we keep competing clients separate?",
          answer: "Yes. Each Brand Hub has its own assets, templates, and users, so team members only see the brands they work on.",
        },
        {
          question: "Is it safe for client work?",
          answer:
            "Licensed music cleared for digital use, brand-owned fonts and assets, permission controls, and multi-factor authentication. Check the license terms for paid placements.",
        },
      ],
    },
  ],
};
