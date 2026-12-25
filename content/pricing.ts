import { AudioLines, CalendarClock, Captions, Crop, Film, ListChecks, MessageSquareText, MonitorSmartphone, RectangleVertical, ScanSearch } from "lucide-react";
import type { Icon } from "@/lib/page-content";

export type Plan = {
  /** Also used in links to the contact form: /get-in-touch?plan=<id> */
  id: string;
  name: string;
  text: string;
  /** Finished clips per month */
  clips: number;
  /** In rupees */
  pricePerClip: number;
  /** Color of the small blocks that show how many clips there are */
  color: string;
};

/** The monthly plans for India. The price per month is worked out from these two numbers, so it is always right. */
export const plans: Plan[] = [
  {
    id: "launch",
    name: "Launch",
    text: "For creators and businesses starting consistent content production.",
    clips: 100,
    pricePerClip: 249,
    color: "var(--color-lavender)",
  },
  {
    id: "growth",
    name: "Growth",
    text: "For established creators and businesses producing content regularly.",
    clips: 200,
    pricePerClip: 219,
    color: "var(--color-bolt)",
  },
  {
    id: "scale",
    name: "Scale",
    text: "For businesses, content teams and growing media operations.",
    clips: 300,
    pricePerClip: 209,
    color: "var(--color-slate)",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    text: "For agencies, podcast networks and high-volume publishers.",
    clips: 500,
    pricePerClip: 189,
    color: "var(--color-orange)",
  },
];

/** The plan without a fixed price */
export const customPlan = {
  id: "custom",
  name: "Custom",
  text: "For agencies and enterprise clients requiring customized production capacity.",
  clips: "500+",
  price: "Custom Pricing",
};

/** 24900 becomes ₹24,900 */
export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
export const pricePerMonth = ({ clips, pricePerClip }: Plan) => rupees(clips * pricePerClip);
export const planLink = (id: string) => `/get-in-touch?plan=${id}`;

/** What every plan includes */
export const included: { icon: Icon; title: string; text: string }[] = [
  { icon: ScanSearch, title: "AI-assisted clip discovery", text: "Transcripts are analyzed to find moments that can stand on their own." },
  { icon: Film, title: "Short-form video editing", text: "Selected moments are cut, paced and finished as complete videos." },
  { icon: RectangleVertical, title: "9:16 vertical formatting", text: "Made for Reels, Shorts, TikTok and other vertical feeds." },
  { icon: MonitorSmartphone, title: "1080 × 1920 output", text: "Full HD vertical files, ready to upload." },
  { icon: Captions, title: "Animated captions", text: "Easy to follow with the sound off, in the style you choose." },
  { icon: Crop, title: "Smart reframing", text: "Landscape recordings are reframed to keep the subject in view." },
  { icon: AudioLines, title: "Standard audio enhancement", text: "Balanced levels and clearer voices." },
  { icon: ListChecks, title: "Quality checks", text: "Captions, framing, sound and export are checked before delivery." },
  { icon: MessageSquareText, title: "One consolidated revision round", text: "Collect your feedback on a batch and send it in one go." },
  { icon: CalendarClock, title: "Scheduled batch delivery", text: "Clips arrive in planned batches, in one place." },
];

export const extrasNote =
  "Custom motion graphics, complex animations, extensive B-roll, urgent delivery and additional revisions may require separate pricing.";

export const pricingQuestions = [
  {
    question: "How is the monthly price worked out?",
    answer: `Every plan has a fixed number of clips and a price per clip. Launch, for example, is ${plans[0].clips} clips at ${rupees(plans[0].pricePerClip)} each, which comes to ${pricePerMonth(plans[0])} per month. The price per clip goes down as the volume goes up.`,
  },
  {
    question: "What is the difference between the plans?",
    answer:
      "The number of clips and the price per clip. The way we work is the same for everyone: clip discovery, editing, captions, reframing, audio, quality checks and one consolidated revision round.",
  },
  { question: "What may cost extra?", answer: extrasNote },
  {
    question: "Is there a limit on how much footage I can send?",
    answer:
      "Plans are based on finished clips, not on an open-ended amount of source footage. Tell us roughly how much you record each month, and we will confirm what fits your plan.",
  },
  {
    question: "What if I need more than 500 clips a month?",
    answer: "Then a custom plan is the right place to start. Tell us about your channels, your volume and your schedule, and we will prepare a proposal.",
  },
];
