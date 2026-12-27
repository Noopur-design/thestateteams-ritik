import type { Plan, Pricing, Question, Trial } from "./types";

/** 139500 becomes ₹1,39,500 */
export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

/** 0 is the slower delivery, 1 the faster one */
export type Speed = 0 | 1;

export const monthlyTotal = ({ clips, prices }: Plan, speed: Speed) => clips * prices[speed];

/** What a plan saves each month against the price per clip of the smallest plan */
export const monthlySaving = ({ plans }: Pricing, { clips, prices }: Plan) => Math.max(0, (plans[0].prices[0] - prices[0]) * clips);

export const clipsOf = (count: number) => `${count} ${count === 1 ? "clip" : "clips"}`;
/** The trial as a choice in the contact form, and the way to find it again in an enquiry */
export const trialChoice = ({ clips, price }: Trial) => `Trial, ${clipsOf(clips)} for ${rupees(price)}`;
export const isTrialChoice = (choice: string) => choice.startsWith("Trial, ");

/** The answer to a question. Those about prices follow from the plans. */
export function answerTo({ answer, auto }: Question, { plans, speeds, extrasNote, trial }: Pricing) {
  const first = plans[0];
  const last = plans[plans.length - 1];
  if (!auto || !first) return answer;
  if (auto === "extras") return extrasNote;
  if (auto === "trial")
    return `Yes. New clients can try ${clipsOf(trial.clips)} for ${rupees(trial.price)}, once. We pick the moments from your own recording and deliver within ${trial.days} days. After that you can choose a plan, but you do not have to.`;
  if (auto === "monthly")
    return `The number of clips times the price per clip. ${first.clips} ${speeds[0]} clips at ${rupees(first.prices[0])} each come to ${rupees(monthlyTotal(first, 0))} a month.`;
  if (auto === "speeds")
    return `Delivery time and price. ${speeds[1]} clips are ready sooner and cost ${rupees(first.prices[1] - first.prices[0])} more each. For ${first.clips} clips that is within ${first.days[1]} days instead of ${first.days[0]}, for ${last.clips} clips within ${last.days[1]} instead of ${last.days[0]}. The clips are the same.`;
  return `The smallest plan is ${first.clips} clips a month at ${rupees(first.prices[0])} each, delivered within ${first.days[0]} days. Larger plans cost less per clip, down to ${rupees(last.prices[0])}. ${trial.isOn ? `New clients can try ${clipsOf(trial.clips)} for ${rupees(trial.price)} first. ` : ""}The pricing page shows them all.`;
}
