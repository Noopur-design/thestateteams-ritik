import { AudioLines, CalendarClock, Captions, Crop, Film, ListChecks, MessageSquareText, MonitorSmartphone, RectangleVertical, ScanSearch } from "lucide-react";
import type { Icon } from "@/lib/page-content";

/** One clip volume at a given price per clip. The monthly total is always clips × pricePerClip. */
export type Tier = { clips: number; pricePerClip: number };

/** A delivery speed, each with its own price per clip at every volume. */
export type DeliveryMode = {
  id: "standard" | "priority";
  name: string;
  /** Turnaround in days */
  days: number;
  tagline: string;
  /** CSS colour used to tint this mode's cards */
  accent: string;
  tiers: Tier[];
};

/** The two delivery options. Standard is slower and cheaper; Priority is faster and costs more per clip. */
export const deliveryModes: DeliveryMode[] = [
  {
    id: "standard",
    name: "Standard",
    days: 30,
    tagline: "Clips delivered within 30 days.",
    accent: "var(--color-bolt)",
    tiers: [
      { clips: 100, pricePerClip: 349 },
      { clips: 200, pricePerClip: 329 },
      { clips: 300, pricePerClip: 309 },
      { clips: 500, pricePerClip: 279 },
    ],
  },
  {
    id: "priority",
    name: "Priority",
    days: 15,
    tagline: "Clips delivered within 15 days.",
    accent: "var(--color-orange)",
    tiers: [
      { clips: 100, pricePerClip: 449 },
      { clips: 200, pricePerClip: 429 },
      { clips: 300, pricePerClip: 409 },
      { clips: 500, pricePerClip: 379 },
    ],
  },
];

/** The clip volumes offered, in order. The same for both delivery modes. */
export const clipTiers = [100, 200, 300, 500] as const;

/** The volume we recommend as the balance of price per clip and output. */
export const recommendedClips = 300;

/** The open-ended plan for the highest volumes. */
export const customTier = {
  clips: "500+",
  label: "Custom",
  text: "For agencies and enterprise clients needing more than 500 clips a month or a bespoke production setup.",
};

/** 139500 becomes ₹1,39,500 */
export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
export const monthlyTotal = ({ clips, pricePerClip }: Tier) => clips * pricePerClip;

/** Look up a volume within a delivery mode. */
export const tierOf = (modeIndex: number, clips: number) => deliveryModes[modeIndex].tiers.find((t) => t.clips === clips)!;

/** The plan buttons link here, e.g. /get-in-touch?plan=200 or ?plan=custom */
export const planLink = (plan: number | string) => `/get-in-touch?plan=${plan}`;

/** What every plan includes, whichever delivery speed and volume. */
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
  "Custom motion graphics, complex animations, extensive B-roll, urgent requests and additional revisions may require separate pricing.";

export const pricingQuestions = [
  {
    question: "How is the monthly price worked out?",
    answer: `Every plan is a number of clips at a price per clip. Standard 100 clips, for example, is ${rupees(349)} each, which comes to ${rupees(34900)} a month. The price per clip goes down as the volume goes up.`,
  },
  {
    question: "What is the difference between Standard and Priority?",
    answer:
      "Delivery speed. Standard clips arrive within 30 days; Priority clips arrive within 15 days and cost a little more per clip. Everything else — clip discovery, editing, captions, reframing, audio, quality checks and one consolidated revision round — is the same.",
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
