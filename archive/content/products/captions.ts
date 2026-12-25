import { AudioLines, Captions, FileText, Frame, Languages, Palette, Pencil, Smartphone, Sparkles } from "lucide-react";
import { requestDemo, startForFree } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const captions: PageContent = {
  meta: {
    title: "Captions: On-Brand Auto Captions for Social Video | Slate",
    description:
      "Transcribe any clip in one tap, style captions with your brand presets, translate for every market, and export SRTs. Captions for social teams on web and iOS.",
  },
  hero: {
    title: "Captions in your brand’s style, in one tap.",
    intro:
      "Slate Captions transcribe any clip, style the words in presets your brand owns, translate them for every market, and export with the video or as an SRT. On web and in the Slate mobile app (iOS and Android), for the whole team.",
    image: "1793398427-chatgpt-image-oct-30-2026-03_13_28-pm.webp",
  },
  sections: [
    {
      type: "features",
      title: "Features",
      ratio: "6 / 5",
      items: [
        {
          title: "Caption presets in your brand’s style",
          text: "Font, color, outline, highlight, and animation saved as presets by the people who own the brand. The team picks a style; nobody rebuilds captions from scratch.",
          image: "1793294407-04-rio-longform-cutdown-v2.webp",
          alt: "Rio cutting a 30-second captioned clip from a full podcast episode",
        },
        {
          title: "Translations for every market",
          text: "Translate a caption track into another language in a click and export a version for each audience, with the same brand styling on all of them.",
          image: "1791778640-03-captions-translations-for-every-market.webp",
          button: startForFree,
        },
        {
          title: "SRT export and import",
          text: "Download captions as an SRT to use anywhere, or bring an edited SRT back in. Captions travel with the video, not just on it.",
          image: "1791778639-04-captions-srt-export-and-import.webp",
        },
        {
          title: "Captions on your phone too",
          text: "The Slate mobile app transcribes, styles, and resizes captions on the spot, so a clip from the sideline goes out captioned and on brand.",
          image: "1791778639-05-captions-captions-on-mobile.webp",
          button: requestDemo,
        },
        {
          title: "Accurate, and easy to fix",
          text: "Transcription that gets names, slang, and crosstalk right far more often than it doesn’t, and a transcript you can edit like a doc when it doesn’t. Fix a word on the canvas or in the transcript and the caption updates. No retyping, no re-render.",
          image: "1791778640-01-captions-auto-captions-and-word-editing.webp",
        },
        {
          title: "Safe zones built in",
          text: "Preview Instagram, TikTok, YouTube, LinkedIn, and Snapchat overlays while you place captions, so the words never sit under a button.",
          image: "1791778639-06-captions-platform-safe-zones.webp",
          button: startForFree,
        },
        {
          title: "Social-first styles, in your brand presets",
          text: "Word-by-word pop, bouncing highlights, karaoke fills, boxed lines, the styles that stop a thumb on Reels and TikTok, built as presets in your brand’s fonts and colors. Pick one, it’s on brand, it’s done.",
          image: "1791780122-08-captions-social-first-styles.webp",
        },
        {
          title: "Dynamic AI Captions",
          text: "Captions that know what’s on screen. AI emphasizes the words that matter, sizes and times them to the delivery, and places them around the subject instead of over it, tucked behind a head, beside a product, clear of the action. The look creators spend an hour on, from a preset.",
          image: "1791780122-09-captions-dynamic-ai-captions.webp",
          badge: "Coming Soon",
        },
        {
          title: "Ask Rio to caption it.",
          text: "“Add captions in our house style.” Rio captions, cuts, and formats your footage on the same timeline, in your brand, from one sentence.",
          image: "1793294407-04-rio-longform-cutdown-v2.webp",
          alt: "Rio cutting a 30-second captioned clip from a full podcast episode",
          button: startForFree,
          isDark: true,
          isWide: true,
        },
      ],
    },
    {
      type: "abilities",
      title: "Everything you need to caption",
      items: [
        { icon: Captions, text: "Automatic transcription" },
        { icon: Pencil, text: "Word-level editing" },
        { icon: Palette, text: "Brand fonts, colors, outlines, highlights" },
        { icon: Sparkles, text: "Caption animations" },
        { icon: Languages, text: "One-click translation" },
        { icon: FileText, text: "SRT download and upload" },
        { icon: Frame, text: "Platform safe zones" },
        { icon: AudioLines, text: "Denoise before you transcribe" },
        { icon: Smartphone, text: "Captions on web and iOS" },
        { icon: Sparkles, text: "Dynamic AI Captions: emphasis and subject-aware placement (coming soon)" },
      ],
    },
    { type: "testimonials", button: startForFree },
    {
      type: "makeItTogether",
      text: "One caption style for the whole team, saved once in the Brand Hub. The intern’s clip and the lead’s clip look the same, and nobody gets a note about the font.",
    },
    {
      type: "questions",
      title: "More about Captions",
      items: [
        {
          question: "What are Slate Captions?",
          answer:
            "Slate Captions are automatic, editable, on-brand captions for social video. Transcribe a clip in one tap, apply a caption preset saved in your Brand Hub, translate it for other markets, and export with the video or as an SRT, on web and iOS.",
        },
        {
          question: "Who are Slate Captions for?",
          answer:
            "Social teams that caption every video and need them to look like the brand, not like the platform default: sports clubs, media companies, consumer brands, B2B marketing teams, and agencies, especially those publishing in more than one language.",
        },
        {
          question: "How accurate are the captions?",
          answer:
            "Captions are generated from a transcription of your audio and are fully editable word by word, so names, terms, and timing can be fixed in the project before export. Cleaning up audio with Denoise first improves results on noisy footage.",
        },
        {
          question: "Can captions match our brand?",
          answer:
            "Yes. Caption presets store font, color, outline, highlight, and animation. Whoever owns the brand sets them once; the team applies them with one tap.",
        },
        {
          question: "Can I translate captions?",
          answer: "Yes. Translate the caption track into another language and export a version per market, keeping the same styling.",
        },
        {
          question: "Can I export an SRT file?",
          answer: "Yes. Download the SRT to use on platforms that take sidecar files, edit it externally, and upload it back into the project.",
        },
        {
          question: "Do captions work on mobile?",
          answer:
            "Yes. The Slate mobile app (iOS and Android) transcribes, styles, and resizes captions on the device, so clips made at an event go out captioned.",
        },
        {
          question: "How is this different from CapCut auto-captions?",
          answer:
            "CapCut captions are styled per person, per video, with no shared presets and no brand controls. Slate captions pull their style from your Brand Hub, so every clip from every teammate matches, and the whole project stays in a shared, permissioned workspace.",
        },
        {
          question: "What are Dynamic AI Captions?",
          answer:
            "Coming soon. Dynamic AI Captions read the video as well as the audio: they emphasize the words that carry the line, time them to the delivery, and place them around the subject rather than over it, behind a head, beside a product, out of the action. The result is the hand-animated caption look social creators are known for, generated from your brand preset.",
        },
      ],
    },
  ],
};
