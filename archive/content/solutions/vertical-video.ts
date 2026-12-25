import { startForFree } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const verticalVideo: PageContent = {
  meta: {
    title: "Vertical Video for Reels, TikTok & Shorts | Slate",
    description:
      "Turn any footage into vertical video: subject-centered reframing, captions in your brand style, safe zones built in. For social teams, on web and phone.",
  },
  hero: {
    title: "All of your clips and designs, on-brand, built for vertical",
    intro:
      "Reels, TikTok, Shorts, Stories. Slate takes the footage you have, horizontal broadcast or phone-shot, and turns it into vertical video with the subject centered, captions in your style, and safe zones clear, from the browser or the phone. The format your audience watches, from the content you already have.",
    image: "1791910958-00-vertical-video-a9caae.webp",
  },
  sections: [
    {
      type: "features",
      title: "How Slate does it",
      items: [
        {
          title: "Reframe to the subject",
          text: "Turn 16:9 into 9:16 with the speaker kept in frame, and extend a background to fill the shot instead of cropping it.",
          image: "1791910960-01-vertical-video.webp",
        },
        {
          title: "Captions built for the scroll",
          text: "Word-by-word pop, highlights, karaoke fills, in your brand’s fonts and colors, placed clear of the platform UI.",
          image: "1791780122-08-captions-social-first-styles.webp",
          button: startForFree,
        },
        {
          title: "Optimize for each platform",
          text: "Export sized for Reels, TikTok, Shorts, and Stories from one timeline, with your overlays and licensed music applied.",
          image: "1791906207-plvdtyyrypvmdex6rcgz3grmstm.webp",
        },
        {
          title: "Ask Rio to make it vertical.",
          text: "“Chop this down for Reels and center every speaker. in 9x16” Rio edits your real footage on a real timeline, in your brand.",
          image: "1793294407-04-rio-longform-cutdown-v2.webp",
          alt: "Rio cutting a captioned clip from a full episode",
          button: startForFree,
          isDark: true,
        },
      ],
    },
    { type: "testimonials", button: startForFree },
    {
      type: "questions",
      title: "More on vertical video with Slate",
      items: [
        {
          question: "How do I make vertical video in Slate?",
          answer:
            "Open the clip in Creation Studio, reframe to 9:16 with the subject centered, apply a caption preset from your Brand Hub, check the safe zones for each platform, and export. The same flow works in the Slate mobile app.",
        },
        {
          question: "Can I convert horizontal footage to vertical?",
          answer: "Yes. Reframe keeps the speaker or subject in frame, and extend background fills the space instead of cropping the shot.",
        },
        {
          question: "Do captions fit the vertical format?",
          answer:
            "Yes. Caption presets are built for 9:16, and safe-zone overlays for Instagram, TikTok, YouTube, LinkedIn, and Snapchat keep the words clear of the interface.",
        },
        {
          question: "How is this different from CapCut?",
          answer:
            "CapCut is a consumer app for one person with no brand controls, shared projects, or licensed music. Slate is built for teams: brand presets, shared projects with comments, approvals, and audio cleared for brand use.",
        },
      ],
    },
  ],
};
