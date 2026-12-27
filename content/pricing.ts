import type { IconText, Pricing } from "@/lib/cms/types";

/**
 * The plans. Each has two delivery times with a price per clip: first the slower one, then the faster one.
 * The trial is no plan: it is paid once and has one delivery time.
 * Monthly totals, savings and the answers about prices are worked out from these numbers, see lib/cms/pricing.ts.
 */
export const pricing: Pricing = {
  speeds: ["Standard", "Priority"],
  trial: {
    isOn: true,
    clips: 3,
    price: 299,
    days: 3,
    note: "Once for new clients",
    bestFor: "See what we find in your own recording",
    pace: "Before you choose a plan",
    facts: ["Hand-picked moments", "Animated captions", "One revision round", "Vertical, 1080\u00a0×\u00a01920"],
  },
  plans: [
    { clips: 50, days: [7, 5], prices: [369, 469], bestFor: "A new channel that wants to post every day", pace: "More than 1 post a day" },
    { clips: 100, days: [10, 7], prices: [349, 449], bestFor: "One channel that posts every day", pace: "More than 3 posts a day" },
    { clips: 200, days: [15, 10], prices: [329, 429], bestFor: "Two channels, or one that posts more often", pace: "More than 6 posts a day" },
    { clips: 300, days: [25, 18], prices: [309, 409], bestFor: "Three channels or hosts, each posting every day", pace: "10 posts a day", isRecommended: true },
    { clips: 500, days: [30, 21], prices: [279, 379], bestFor: "Media teams and brands with around five channels", pace: "More than 16 posts a day" },
  ],
  facts: ["Hand-picked moments", "Sent in batches", "One revision round per batch", "Vertical, 1080\u00a0×\u00a01920"],
  customTitle: "More than 500 clips a month?",
  customText: "We agree on the price and the delivery time with you.",
  extrasNote: "Custom motion graphics, complex animation, extensive B-roll, urgent requests and extra revisions may be priced separately.",
};

/** What every plan includes, whichever delivery time and volume */
export const included: IconText[] = [
  { icon: "ScanSearch", title: "Moment selection", text: "Our team goes through your recording and picks the best parts." },
  { icon: "Scissors", title: "Clean cuts", text: "Every clip starts and ends at the right second." },
  { icon: "Captions", title: "Animated captions", text: "People can follow along with the sound off." },
  { icon: "Crop", title: "Vertical framing", text: "The speaker or the action stays in the picture." },
  { icon: "AudioLines", title: "Audio cleanup", text: "Voices are easier to understand on a phone." },
  { icon: "ListChecks", title: "Quality checks", text: "We look at every clip again before you get it." },
  { icon: "MessageSquareText", title: "One revision round", text: "Collect your changes for a batch, and we make them in one go." },
  { icon: "CalendarClock", title: "Scheduled batches", text: "Your clips arrive on a schedule that we agree on." },
];
