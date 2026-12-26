import { AudioLines, CalendarClock, Captions, Crop, Film, ListChecks, MessageSquareText, ScanSearch } from "lucide-react";
import type { Icon } from "@/lib/page-content";
import { whatsappLink } from "./links";
import { site } from "./site";

/** One clip volume at a given price per clip. The monthly total is always clips × pricePerClip. */
export type Tier = { clips: number; pricePerClip: number };

/** A delivery speed, each with its own price per clip at every volume. */
export type DeliveryMode = {
  id: "standard" | "priority";
  name: string;
  /** Turnaround in days */
  days: number;
  tiers: Tier[];
};

/** The two delivery options. Standard is slower and cheaper; Priority is faster and costs more per clip. */
export const deliveryModes: DeliveryMode[] = [
  {
    id: "standard",
    name: "Standard",
    days: 30,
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

/** Who a volume suits, and what it means in posts: clips divided by 30 days */
export const planDetails: Record<(typeof clipTiers)[number], { bestFor: string; pace: string }> = {
  100: { bestFor: "One channel that posts every day", pace: "More than 3 posts a day" },
  200: { bestFor: "Two channels, or one that posts more often", pace: "More than 6 posts a day" },
  300: { bestFor: "Three channels or hosts, each posting every day", pace: "10 posts a day" },
  500: { bestFor: "Media teams and brands with around five channels", pace: "More than 16 posts a day" },
};

/** What holds for every plan, on the cards of the pricing page */
export const planFacts = ({ days }: DeliveryMode) => [
  "Hand-picked moments",
  `Ready within ${days} days`,
  "Sent in batches",
  "One revision round per batch",
  "Vertical, 1080\u00a0×\u00a01920",
];

/** The volume we recommend as the balance of price per clip and output. */
export const recommendedClips = 300;

/** The open-ended plan for the highest volumes. */
export const customTier = { clips: "500+", title: "More than 500 clips a month?", text: "We put together a plan for agencies and media teams." };

/** 139500 becomes ₹1,39,500 */
export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
export const monthlyTotal = ({ clips, pricePerClip }: Tier) => clips * pricePerClip;

/** What a plan saves each month against the price per clip of the smallest plan. The same for both delivery speeds. */
export const monthlySaving = ({ clips, pricePerClip }: Tier) => (deliveryModes[0].tiers[0].pricePerClip - pricePerClip) * clips;

/** Look up a volume within a delivery mode. */
export const tierOf = (modeIndex: number, clips: number) => deliveryModes[modeIndex].tiers.find((t) => t.clips === clips)!;

/** The plan buttons: a WhatsApp chat that names the plan, or the contact form with both choices made, e.g. /get-in-touch?plan=200&delivery=priority */
export const planLink = (plan: number | "custom", mode?: DeliveryMode) =>
  whatsappLink(
    plan === "custom"
      ? `Hi ${site.name}, I need more than ${clipTiers.at(-1)} clips a month.`
      : `Hi ${site.name}, I am interested in ${plan} clips a month${mode ? ` with ${mode.name} delivery` : ""}.`,
  ) || `/get-in-touch?plan=${plan}${mode ? `&delivery=${mode.id}` : ""}`;

/** What every plan includes, whichever delivery speed and volume. */
export const included: { icon: Icon; title: string }[] = [
  { icon: ScanSearch, title: "Moment selection" },
  { icon: Film, title: "Full edit" },
  { icon: Captions, title: "Animated captions" },
  { icon: Crop, title: "9:16 reframing" },
  { icon: AudioLines, title: "Audio cleanup" },
  { icon: ListChecks, title: "Quality checks" },
  { icon: MessageSquareText, title: "One revision round" },
  { icon: CalendarClock, title: "Scheduled batches" },
];

export const extrasNote = "Custom motion graphics, complex animation, extensive B-roll, urgent requests and extra revisions may be priced separately.";

const [standard, priority] = deliveryModes;

export const pricingQuestions = [
  {
    question: "Which plan should I choose?",
    answer: "Count the posts you want in a month. 100 clips cover about 3 posts a day, and 300 cover 10. If you run several channels, add up the clips for all of them.",
  },
  {
    question: "What is the difference between Standard and Priority?",
    answer: `Delivery time and price. Standard clips arrive within ${standard.days} days. Priority clips arrive within ${priority.days} days and cost ${rupees(priority.tiers[0].pricePerClip - standard.tiers[0].pricePerClip)} more each. The editing is the same.`,
  },
  {
    question: "How is the monthly price worked out?",
    answer: `The number of clips times the price per clip. 100 Standard clips at ${rupees(349)} each come to ${rupees(34900)} a month.`,
  },
  { question: "What may cost extra?", answer: extrasNote },
  {
    question: "How much footage can I send?",
    answer: "Plans count finished clips, not hours of footage. Tell us roughly how much you record, and we confirm what fits.",
  },
  {
    question: "Can you guarantee a number of views?",
    answer: "No. How a clip performs depends on the platform and its audience, so nobody can promise that.",
  },
];

/** The last question on every service page */
export const costQuestion = {
  question: "What does it cost?",
  answer: `The smallest plan is ${clipTiers[0]} clips a month at ${rupees(standard.tiers[0].pricePerClip)} each, delivered within ${standard.days} days. Larger plans cost less per clip, down to ${rupees(standard.tiers.at(-1)!.pricePerClip)}. The pricing page shows them all.`,
};
