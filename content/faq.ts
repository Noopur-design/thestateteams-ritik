import type { Question } from "@/lib/cms/types";

/** The questions on the home page */
export const faq: Question[] = [
  {
    question: "What is video clipping?",
    answer:
      "You give us a long recording. We find the parts worth posting and cut each one out as a short vertical video, so one recording becomes many posts.",
  },
  {
    question: "How do we start?",
    answer:
      "Tell us what you record and how many clips you want each month. We agree on the style and the schedule with you, then you send the first recording.",
  },
  {
    question: "Which videos can you clip?",
    answer:
      "Podcasts, talking-head videos, interviews, gaming, lessons, business content, livestream recordings and property videos. If yours is something else, ask us.",
  },
  {
    question: "Can I choose the editing style?",
    answer: "Yes. Start from Clean, Dynamic or Story, and send your fonts, colors and any clips you like. Complex animation may be priced separately.",
  },
  {
    question: "What do I receive?",
    answer: "Vertical 1080 × 1920 videos with captions, ready for Reels, Shorts, TikTok and Facebook. They arrive in scheduled batches.",
  },
  {
    question: "Are revisions included?",
    answer: "One round per batch. Collect your feedback and send it in one go. Further revisions may be priced separately.",
  },
  {
    question: "Do you post the clips for us?",
    answer: "No. You get the video files and post them on your own channels, or pass them to your own editor. You pay for each clip and not for its views.",
  },
];

/** The questions on /how-it-works */
export const sendingQuestions: Question[] = [
  {
    question: "How do I send a long recording?",
    answer:
      "Message us first and tell us how long it is, so we can agree on the best way to send it. We need the original file, because a copy from a messaging app has lost quality.",
  },
  {
    question: "Can you clip a video that is already published?",
    answer: "Yes, as long as you own it or have permission to use it. That includes the music and the people in it.",
  },
  {
    question: "Who picks the moments?",
    answer:
      "Our team does. We may use software to search a long recording, but people decide which moments become clips. If you remember a good part, or want something left out, tell us when you send it.",
  },
  {
    question: "What if my recording is confidential?",
    answer: "Tell us before you send it, so we can agree on how it is shared.",
  },
];

/** The questions on /pricing. Where `auto` is set, the answer is worked out from the prices. */
export const pricingQuestions: Question[] = [
  {
    question: "Which plan should I choose?",
    answer:
      "Count the posts you want in a month. 50 clips cover more than 1 post a day, 100 cover about 3, and 300 cover 10. If you run several channels, add up the clips for all of them.",
  },
  { question: "Can I try you before I choose a plan?", answer: "", auto: "trial" },
  { question: "What is the difference between Standard and Priority?", answer: "", auto: "speeds" },
  { question: "How is the monthly price worked out?", answer: "", auto: "monthly" },
  { question: "What may cost extra?", answer: "", auto: "extras" },
  {
    question: "How much footage can I send?",
    answer: "Plans count finished clips, not hours of footage. Tell us roughly how much you record, and we confirm what fits.",
  },
  {
    question: "Can you guarantee a number of views?",
    answer: "No. How a clip performs depends on the platform and its audience, so nobody can promise that.",
  },
];
