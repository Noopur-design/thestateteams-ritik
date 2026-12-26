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

/** The volume we recommend as the balance of price per clip and output. */
export const recommendedClips = 300;

/** The open-ended plan for the highest volumes. */
export const customTier = { clips: "500+", text: "For agencies and media teams that need more, or a setup of their own." };

/** 139500 becomes ₹1,39,500 */
export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
export const monthlyTotal = ({ clips, pricePerClip }: Tier) => clips * pricePerClip;

/** Look up a volume within a delivery mode. */
export const tierOf = (modeIndex: number, clips: number) => deliveryModes[modeIndex].tiers.find((t) => t.clips === clips)!;

/** How much less a clip costs than in the smallest plan, in whole percent (rounded down) */
export const savingOf = (modeIndex: number, clips: number) =>
  Math.floor((1 - tierOf(modeIndex, clips).pricePerClip / deliveryModes[modeIndex].tiers[0].pricePerClip) * 100);

/** The plan buttons: a WhatsApp chat that names the plan, or the contact form with the volume already chosen, e.g. /get-in-touch?plan=200 */
export const planLink = (plan: number | "custom", mode?: DeliveryMode) =>
  whatsappLink(
    plan === "custom"
      ? `Hi ${site.name}, I need more than ${clipTiers.at(-1)} clips a month.`
      : `Hi ${site.name}, I am interested in ${plan} clips a month${mode ? ` with ${mode.name} delivery` : ""}.`,
  ) || `/get-in-touch?plan=${plan}`;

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

export const pricingQuestions = [
  {
    question: "What is the difference between Standard and Priority?",
    answer: "Only the delivery time. Standard clips arrive within 30 days, Priority clips within 15 days. The editing is the same.",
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
];
