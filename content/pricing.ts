import { AudioLines, CalendarClock, Captions, Crop, ListChecks, MessageSquareText, ScanSearch, Scissors } from "lucide-react";
import type { IconItem } from "@/components/ui/IconList";
import { whatsappLink } from "./links";
import { site } from "./site";

/** One clip volume at a given delivery speed. The monthly total is always clips × pricePerClip. */
export type Tier = {
  clips: number;
  /** The clips are ready within this many days */
  days: number;
  pricePerClip: number;
};

/** A delivery speed, with its own time and price at every volume */
export type DeliveryMode = { id: "standard" | "priority"; name: string; tiers: Tier[] };

/** The two delivery options. Standard is slower and cheaper; Priority is faster and costs more per clip. More clips take longer. */
export const deliveryModes: DeliveryMode[] = [
  {
    id: "standard",
    name: "Standard",
    tiers: [
      { clips: 100, days: 10, pricePerClip: 349 },
      { clips: 200, days: 15, pricePerClip: 329 },
      { clips: 300, days: 25, pricePerClip: 309 },
      { clips: 500, days: 30, pricePerClip: 279 },
    ],
  },
  {
    id: "priority",
    name: "Priority",
    tiers: [
      { clips: 100, days: 7, pricePerClip: 449 },
      { clips: 200, days: 10, pricePerClip: 429 },
      { clips: 300, days: 18, pricePerClip: 409 },
      { clips: 500, days: 21, pricePerClip: 379 },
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
export const planFacts = ["Hand-picked moments", "Sent in batches", "One revision round per batch", "Vertical, 1080\u00a0×\u00a01920"];

/** The volume we recommend as the balance of price per clip and output. */
export const recommendedClips = 300;

/** The open-ended plan for the highest volumes. */
export const customTier = { clips: "500+", title: "More than 500 clips a month?", text: "We agree on the price and the delivery time with you." };

/** 139500 becomes ₹1,39,500 */
export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
export const monthlyTotal = ({ clips, pricePerClip }: Tier) => clips * pricePerClip;

/** What a plan saves each month against the price per clip of the smallest plan. The same for both delivery speeds. */
export const monthlySaving = ({ clips, pricePerClip }: Tier) => (deliveryModes[0].tiers[0].pricePerClip - pricePerClip) * clips;

/** Look up a volume within a delivery mode. */
export const tierOf = (modeIndex: number, clips: number) => deliveryModes[modeIndex].tiers.find((t) => t.clips === clips)!;

/** The plan buttons: a WhatsApp chat that names the plan and the delivery time, or the contact form with both choices made, e.g. /get-in-touch?plan=200&delivery=priority */
export const planLink = (clips: number, modeIndex: number) => {
  const { id, name } = deliveryModes[modeIndex];
  return (
    whatsappLink(`Hi ${site.name}, I am interested in ${clips} clips a month, delivered within ${tierOf(modeIndex, clips).days} days (${name}).`) ||
    `/get-in-touch?plan=${clips}&delivery=${id}`
  );
};

/** The same for the highest volumes */
export const customPlanLink = whatsappLink(`Hi ${site.name}, I need more than ${clipTiers.at(-1)} clips a month.`) || "/get-in-touch?plan=custom";

/** What every plan includes, whichever delivery speed and volume. */
export const included: IconItem[] = [
  { icon: ScanSearch, title: "Moment selection", text: "Our team goes through your recording and picks the best parts." },
  { icon: Scissors, title: "Clean cuts", text: "Every clip starts and ends at the right second." },
  { icon: Captions, title: "Animated captions", text: "People can follow along with the sound off." },
  { icon: Crop, title: "Vertical framing", text: "The speaker or the action stays in the picture." },
  { icon: AudioLines, title: "Audio cleanup", text: "Voices are easier to understand on a phone." },
  { icon: ListChecks, title: "Quality checks", text: "We look at every clip again before you get it." },
  { icon: MessageSquareText, title: "One revision round", text: "Collect your changes for a batch, and we make them in one go." },
  { icon: CalendarClock, title: "Scheduled batches", text: "Your clips arrive on a schedule that we agree on." },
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
    answer: `Delivery time and price. Priority clips are ready sooner and cost ${rupees(priority.tiers[0].pricePerClip - standard.tiers[0].pricePerClip)} more each. For ${clipTiers[0]} clips that is within ${priority.tiers[0].days} days instead of ${standard.tiers[0].days}, for ${clipTiers.at(-1)} clips within ${priority.tiers.at(-1)!.days} instead of ${standard.tiers.at(-1)!.days}. The clips are the same.`,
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
  answer: `The smallest plan is ${clipTiers[0]} clips a month at ${rupees(standard.tiers[0].pricePerClip)} each, delivered within ${standard.tiers[0].days} days. Larger plans cost less per clip, down to ${rupees(standard.tiers.at(-1)!.pricePerClip)}. The pricing page shows them all.`,
};
