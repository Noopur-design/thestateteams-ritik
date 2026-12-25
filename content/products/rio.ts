import { AudioWaveform, Crop, EighthNotes, Palette, PanelBottom, Scissors, Volume2, Zap, ZoomIn } from "lucide-react";
import { requestDemo, startForFree } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const rio: PageContent = {
  meta: {
    title: "Rio: Slate’s AI Editor for Marketing Teams | Slate",
    description: "Rio is Slate’s AI video editor. Describe the cut and it edits your real footage on a real timeline, in your brand. It never generates video.",
  },
  hero: {
    title: "Edit your footage by asking. Rio is Slate’s AI editor for marketing teams.",
    intro:
      "Rio is Slate’s video editing assistant for social and marketing teams. It doesn’t generate video, it edits yours: tell it what you want in plain language and a first cut lands on a real timeline, in your brand. You stay the author.",
    mobileImage: "1793324992-01-rio-thumbnail.webp",
    image: "1793325015-01-rio-full.webp",
  },
  sections: [
    {
      type: "mediaText",
      title: "It doesn’t generate video. It edits yours.",
      eyebrow: "Real footage",
      mediaSide: "right",
      video: { id: "wASNmpv8vnht00WhIkCk006Yisi6E2Gdin", poster: "/images/video-wASNmpv8vnht00Wh-43d33c.jpg", width: 1688, height: 1080 },
      text: [
        "Rio works with the footage you actually shot. No AI avatars, no generated scenes. Just your real clips, edited with AI.",
        "Tell Rio what you want, whether that's turning 10 clips into a 60-second Reel or finding the best moments from a shoot. Keep prompting and refining until the edit is exactly how you want it.",
      ],
      button: startForFree,
    },
    {
      type: "mediaText",
      title: "A timeline you can take over.",
      eyebrow: "Real cuts, real timeline",
      mediaSide: "left",
      image: "1793226281-02-rio-split-screen-v4.webp",
      text: [
        "Rio makes edits directly on Slate's video timeline. Every cut, clip, and caption is yours to move, adjust, or undo.",
        "Want something different? Tell Rio. Prefer to do it yourself? Jump right in. There's no handoff between AI and manual editing. It's all the same project, and you're in control of every detail.",
      ],
    },
    {
      type: "mediaText",
      title: "Your brand, built into every edit.",
      eyebrow: "Inside your brand system",
      mediaSide: "right",
      image: "1793228265-03-rio-brand-applied-v5.webp",
      text: [
        "Set up your fonts, colors, caption style, and approved assets once. Rio learns them and applies them as you edit, so every video looks like it came from your team, no matter who made it.",
        "No more fixing fonts, tweaking colors, or redoing the same changes on every video.",
      ],
      button: requestDemo,
    },
    {
      type: "features",
      title: "AI for social media managers, that actually gets it right",
      ratio: "6 / 5",
      items: [
        {
          title: "Your first draft starts with your input",
          text: "Instead of jumping straight into an edit, Rio reviews your footage and suggests the moments worth keeping. You can preview its selections, rearrange them, swap moments out, or ask it to find more. Once you're happy with the plan, Rio turns those selections into your first draft, ready for you to keep editing.",
          image: "1793294407-04-rio-longform-cutdown-v2.webp",
        },
        {
          title: "Create reusable Editing Skills for your entire team.",
          text: "Teach Rio how your team likes to edit, from animated hooks and zooms to transitions, captions, and pacing. Save those preferences as Skills that anyone on your team can use, so every video follows the same creative direction without having to explain it all over again.",
          image: "1793294429-05-rio-slow-zoom-v2.webp",
          button: startForFree,
        },
        {
          title: "Follow the action. Keep it vertical.",
          text: "Tell Rio to follow the ball, the speaker, or the play, and it reframes the shot to 9:16 with the action in frame the whole way. No keyframes, no manual crop. Automatic action tracking is next up for Rio.",
          image: "1793294448-06-rio-action-tracking-v2.webp",
          alt: "Rio tracking the ball and reframing game footage to 9:16",
          badge: "Coming Soon",
          isDark: true,
          isWide: true,
        },
      ],
    },
    {
      type: "abilities",
      title: "More things you can ask Rio to do for you",
      items: [
        { icon: Scissors, text: "Cut out the bad takes", image: "1793392105-rio-chip-01-cut-bad-takes-c2a125.webp", isLight: true },
        { icon: Crop, text: "Reframe to follow the action (coming soon)", image: "1793392105-rio-chip-02-reframe-subject-d0b07a.webp" },
        { icon: AudioWaveform, text: "Remove filler words, gaps, silences", image: "1793392106-rio-chip-03-remove-filler-087d37.webp", isLight: true },
        { icon: Zap, text: "Add a compelling hook", image: "1793392106-rio-chip-04-compelling-hook-648c9e.webp" },
        { icon: Palette, text: "Apply my brand style", image: "1793392106-rio-chip-05-brand-style-616081.webp" },
        { icon: Volume2, text: "Add sound effects", image: "1793392106-rio-chip-06-sound-effects-a62c64.webp", isLight: true },
        { icon: ZoomIn, text: "Add punch-ins for pace, and visual intrigue", image: "1793392106-rio-chip-07-punch-ins-5ff004.webp", isLight: true },
        { icon: PanelBottom, text: "Create animated lower thirds", image: "1793392106-rio-chip-08-lower-thirds-f8d736.webp", isLight: true },
        { icon: EighthNotes, text: "Add a track from the library and set the levels", image: "1793392106-rio-chip-09-music-track-5a0ae9.webp" },
      ],
    },
    {
      type: "testimonials",
      ids: ["marcela-quintela", "emma-clark", "jennifer-delubac", "michelle-drennan", "tyler-cox", "julia-stern", "tess-smith"],
      button: startForFree,
    },
    {
      type: "makeItTogether",
      text: "Rio lives in the same workspace your whole team already uses. Share a project, save an editing style, leave timestamped feedback, and pick up where anyone left off.",
    },
    {
      type: "questions",
      title: "More about Rio",
      items: [
        {
          question: "What is Rio?",
          answer:
            "Rio is Slate’s AI video editor, built into the Slate platform: a video editing assistant for social media teams. You drop in raw footage, describe the edit in plain language, and a first cut lands on a real timeline in Slate’s full editor, in your brand’s fonts and presets.",
        },
        {
          question: "Does Rio generate video?",
          answer:
            "No. Rio edits footage you shot. It cannot create footage, b-roll, or avatars. Every edit is a real cut of real footage, and your team stays the author.",
        },
        {
          question: "Will Rio pass our AI governance review?",
          answer:
            "Rio is built for it. It is non-generative: it edits existing footage and cannot create footage, b-roll, or avatars. Every change is visible and reversible on the timeline, and a human reviews and approves before anything publishes. Enterprise customers with strict AI policies have cleared Slate for exactly this use. Share your policy with us and we’ll walk through it.",
        },
        {
          question: "Will Rio over-edit my footage?",
          answer:
            "No. Rio makes a first pass that gets you most of the way there and stops. You keep prompting, accept its suggestions, or finish by hand. It’s built to save you work, not create work you have to undo.",
        },
        {
          question: "Can I take over and edit manually?",
          answer:
            "Any time. Every edit Rio makes is a real cut on an exposed timeline in Slate’s editor. Grab it, move it, undo it, or finish the edit yourself.",
        },
        {
          question: "Do I need to learn how to prompt?",
          answer:
            "No. Talk to Rio the way you’d brief a teammate: “find the funniest hook and bring it up front,” “cut the bad takes,” “make it vertical.” Casual, imperfect asks work.",
        },
        {
          question: "How does Rio know my brand?",
          answer:
            "Rio edits inside your Slate brand system: approved fonts, caption presets, safe zones, approved assets, and Slate’s licensed music library. There’s nothing to configure per edit.",
        },
        {
          question: "How is Rio different from CapCut or Opus Clip?",
          answer:
            "Most AI clip tools hand you a rendered file: you take what you get or start over. Rio works on an editable timeline inside Slate, applies your brand system automatically, and keeps your whole team’s projects, assets, and review flow in one place.",
        },
        {
          question: "What can Rio edit?",
          answer:
            "Almost anything a social team shoots. Rio is strongest wherever people are talking: interviews, pressers, podcasts, webinars, keynotes, mini mics, customer calls, and talking-head explainers, because it reads the transcript to find the moments. It also builds multi-clip reels and recaps from the clips you hand it, cuts behind-the-scenes and skit footage for timing, and reframes any of it for vertical. If it was shot by your team, Rio can work with it.",
        },
        {
          question: "How do I get started?",
          answer: "Rio is available with a self-serve trial inside Slate. Usage runs on AI Credits, and each plan comes with a credit allocation.",
        },
      ],
    },
  ],
};
