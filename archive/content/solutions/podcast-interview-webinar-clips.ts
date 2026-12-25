import { startForFree } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const podcastInterviewWebinarClips: PageContent = {
  meta: {
    title: "Turn Podcasts, Interviews & Webinars into Clips | Slate",
    description:
      "Turn long recordings into branded, captioned vertical clips without scrubbing the file. Podcast, interview, and webinar clips for social teams.",
  },
  hero: {
    title: "One recording. A week of posts.",
    intro:
      "Turn an hour of talking into the five clips worth posting without scrubbing the whole file. Slate reads the transcript, surfaces the strongest moments, cuts them to length, reframes for vertical, and captions them in your style. Ready for review, not for repair.",
    video: { id: "p7qbSRDI4boWx3a223NJ5CFsZt43gBpD", poster: "/images/video-p7qbSRDI4boWx3a2-727d45.jpg", width: 447, height: 782 },
  },
  sections: [
    {
      type: "features",
      title: "How Slate does it",
      items: [
        {
          title: "Find the moments worth posting",
          text: "Drop in the recording and get the strongest segments surfaced from the transcript, cut to length, reframed for vertical.",
          image: "1792004368-01-podcast-interview-webinar-clips.webp",
        },
        {
          title: "Captioned in your style, every clip",
          text: "Your caption preset, your fonts, your safe zones across the whole set. Translate for other markets in a click.",
          image: "1792004368-02-podcast-interview-webinar-clips.webp",
          button: startForFree,
        },
        {
          title: "Close the feedback loop",
          text: "Share the project, comment on the exact clip, approve. The set ships without a single download.",
          image: "1792004368-03-podcast-interview-webinar-clips.webp",
        },
        {
          title: "Ask Rio AI to cut your podcast, webinar, or interview",
          text: "“Turn this podcast into five vertical clips for Reels.” Rio edits your real footage on a real timeline, in your brand.",
          image: "1793294407-04-rio-longform-cutdown-v2.webp",
          alt: "Rio cutting a 30-second captioned clip from a full podcast episode",
          button: startForFree,
          isDark: true,
        },
      ],
    },
    { type: "testimonials", ids: ["tess-smith", "emma-alperovich", "michelle-drennan", "katie-parkes"] },
    { type: "customerStory", slug: "burtons-shortcut-to-faster-smoother-social-content" },
    {
      type: "questions",
      title: "More on podcast, interview & webinar clips with Slate",
      items: [
        {
          question: "How does Slate turn a long recording into short clips?",
          answer:
            "Upload the file and Slate surfaces the strongest moments from the transcript so you don’t scrub the whole thing. Pick the ones you want; each becomes a vertical clip with your caption preset and brand overlays applied, editable on a real timeline.",
        },
        {
          question: "What kinds of recordings work best?",
          answer: "Anything with people talking: podcasts, webinars, keynotes, customer interviews, pressers, Q&As, multi-angle interviews.",
        },
        {
          question: "Can I edit the clips Slate picks?",
          answer: "Yes. Every clip lands on the timeline in Creation Studio, so you can adjust in and out points, fix a caption, or swap the moment.",
        },
        {
          question: "How is this different from Opus Clip or Descript?",
          answer: [
            "The biggest difference is that Slate’s AI knows your brand. Rio is connected to your Brand Hub, so when it adds captions, titles, or cards, it uses your fonts, your colors, your caption presets, and your approved assets. With a standalone tool, you get a generic result you then rework to look like you. With Slate, the first pass already looks like your brand which matters when your team ships dozens of posts a week across multiple channels or properties.",
            "The second difference is where the work happens. Slate’s Rio works directly on your timeline, inside the same platform as your media library, your templates, and your team. You tell it what you want, “cut the dead air, make this vertical, add captions in our preset, translate them to Spanish”, and everything it does lands as normal, editable timeline edits that you can refine by hand. There’s no exporting from one tool and re-uploading into another, and the AI never locks you into a result you can’t adjust.",
            "Finally, Slate is built for teams, not solo creators. Clip tools are optimized for one person farming highlights from their own content. Slate is a system for an organization: shared libraries, brand governance, roles and permissions, and collaboration across people and properties. The result isn’t just a faster edit. It’s a faster edit that’s on-brand, in your library, and ready to ship.",
          ],
        },
      ],
    },
  ],
};
