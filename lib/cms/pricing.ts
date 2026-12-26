import type { Plan, Pricing, Question } from "./types";

/** 139500 becomes ₹1,39,500 */
export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

/** 0 is the slower delivery, 1 the faster one */
export type Speed = 0 | 1;

export const monthlyTotal = ({ clips, prices }: Plan, speed: Speed) => clips * prices[speed];

/** What a plan saves each month against the price per clip of the smallest plan */
export const monthlySaving = ({ plans }: Pricing, { clips, prices }: Plan) => Math.max(0, (plans[0].prices[0] - prices[0]) * clips);

/** The answer to a question. Those about prices follow from the plans. */
export function answerTo({ answer, auto }: Question, { plans, speeds, extrasNote }: Pricing) {
  const first = plans[0];
  const last = plans[plans.length - 1];
  if (!auto || !first) return answer;
  if (auto === "extras") return extrasNote;
  if (auto === "monthly")
    return `The number of clips times the price per clip. ${first.clips} ${speeds[0]} clips at ${rupees(first.prices[0])} each come to ${rupees(monthlyTotal(first, 0))} a month.`;
  if (auto === "speeds")
    return `Delivery time and price. ${speeds[1]} clips are ready sooner and cost ${rupees(first.prices[1] - first.prices[0])} more each. For ${first.clips} clips that is within ${first.days[1]} days instead of ${first.days[0]}, for ${last.clips} clips within ${last.days[1]} instead of ${last.days[0]}. The clips are the same.`;
  return `The smallest plan is ${first.clips} clips a month at ${rupees(first.prices[0])} each, delivered within ${first.days[0]} days. Larger plans cost less per clip, down to ${rupees(last.prices[0])}. The pricing page shows them all.`;
}
