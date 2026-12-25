import { plans } from "./pricing";

const quantities = plans.map(({ clips }) => clips);

/** Frequently asked questions, on the home page and on /how-it-works */
export const faq = [
  {
    question: "What is ClipBomber?",
    answer:
      "ClipBomber is a short-form content production service. We turn long videos into vertical clips for Instagram Reels, YouTube Shorts, TikTok, Facebook Reels and similar platforms. AI helps us find possible moments and speeds up the workflow. Editing and quality review make them ready to publish.",
  },
  {
    question: "What types of videos can I submit?",
    answer:
      "Podcasts, talking-head videos, interviews, gaming, educational content, business and SaaS content, and livestream recordings. If yours is something else, tell us about it and we will let you know whether we can help.",
  },
  {
    question: "How does AI-powered clipping work?",
    answer:
      "Our workflow analyzes the transcript of your recording and identifies potentially valuable moments, such as a clear answer, a strong opinion or a good story. Selected moments are then edited, captioned, reframed and checked. AI supports the selection, but nobody can promise how a clip will perform.",
  },
  {
    question: "Which platforms are supported?",
    answer:
      "Clips are made for Instagram Reels, YouTube Shorts, TikTok and Facebook Reels. Because they use the standard 9:16 format, they also fit other platforms with vertical video.",
  },
  { question: "What is the standard output resolution?", answer: "1080 × 1920 pixels, in vertical 9:16 format." },
  {
    question: "How many clips can I order?",
    answer: `Monthly plans include ${quantities.slice(0, -1).join(", ")} or ${quantities.at(-1)} clips. If you need more than ${quantities.at(-1)} clips a month, we can put together a custom plan.`,
  },
  {
    question: "Can I request a specific editing style?",
    answer:
      "Yes. Choose Clean, Dynamic or Story as a starting point, and share your fonts, colors and examples you like. Custom motion graphics and complex animations may require separate pricing.",
  },
  {
    question: "How does the delivery process work?",
    answer:
      "Clips are delivered in scheduled batches, in one central place, and we agree on the schedule with you at the start. Every clip goes through technical checks and appropriate quality review first.",
  },
  {
    question: "Are revisions included?",
    answer: "Yes, one consolidated revision round. Collect your feedback on a batch and send it in one go. Additional revisions may require separate pricing.",
  },
  {
    question: "Do you offer custom agency or enterprise plans?",
    answer: `Yes. The Enterprise plan covers ${quantities.at(-1)} clips a month for agencies, podcast networks and high-volume publishers. If you need more, or a different setup, contact our team about a custom plan.`,
  },
];
