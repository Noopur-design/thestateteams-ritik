import { defaults } from "@/lib/cms/defaults";
import { monthlyTotal, rupees, type Speed } from "@/lib/cms/pricing";
import type { Plan, Pricing, SiteDoc } from "@/lib/cms/types";
import { textFields } from "@/lib/cms/texts";
import { pageName, pathName } from "./names";

const speedsOf: Speed[] = [0, 1];

/** Mistakes in one plan that would cost money or confuse a visitor */
export function mistakesIn(plan: Plan, { plans, speeds }: Pricing): string[] {
  const { clips, days, prices } = plan;
  const [slow, fast] = speeds;
  const found: string[] = [];
  if (!clips) found.push("The number of clips is missing.");
  if (plans.some((other) => other !== plan && other.clips === clips)) found.push(`Two plans have ${clips} clips. Change one of them or remove it.`);
  for (const speed of speedsOf) {
    if (!prices[speed]) found.push(`${speeds[speed]} has no price.`);
    if (!days[speed]) found.push(`${speeds[speed]} has no delivery time.`);
  }
  if (days[0] && days[1] && days[1] >= days[0]) found.push(`${fast} takes ${days[1]} days and ${slow} ${days[0]}. ${fast} should be quicker.`);
  if (prices[0] && prices[1] && prices[1] <= prices[0])
    found.push(`${fast} costs ${rupees(prices[1])} per clip and ${slow} ${rupees(prices[0])}. ${fast} should cost more.`);
  for (const speed of speedsOf) {
    const cheaper = plans.find((other) => other.clips && other.clips < clips && other.prices[speed] && other.prices[speed] < prices[speed]);
    if (cheaper) found.push(`With ${speeds[speed]}, a clip costs more than in the smaller plan with ${cheaper.clips} clips.`);
  }
  return found;
}

export type OldNumber = { place: string; text: string; words: string[]; href: string };

/** Texts written by hand that name a price, a number of clips or a speed that neither a plan nor the trial has any more. They do not follow the prices by themselves. */
export function textsWithOldNumbers({ pricing, seo, questions, services, text }: SiteDoc): OldNumber[] {
  const { plans, speeds, trial } = pricing;
  const amounts = new Set([
    ...(trial.isOn ? [trial.price] : []),
    ...plans.flatMap((plan) => speedsOf.flatMap((speed) => [plan.prices[speed], monthlyTotal(plan, speed)])),
  ]);
  const volumes = new Set([...(trial.isOn ? [trial.clips] : []), ...plans.map(({ clips }) => clips)]);
  const oldSpeeds = defaults.pricing.speeds.filter((name) => !speeds.includes(name));
  const number = (digits: string) => Number(digits.replaceAll(",", ""));
  const oldIn = (value: string) => [
    ...[...value.matchAll(/₹\s?([\d,]*\d)/g)].filter(([, digits]) => !amounts.has(number(digits))).map(([match]) => match),
    ...[...value.matchAll(/(\d[\d,]*) clips/g)].filter(([, digits]) => !volumes.has(number(digits))).map(([match]) => match),
    ...oldSpeeds.filter((name) => new RegExp(`\\b${name}\\b`).test(value)),
  ];
  const lists = [
    { name: "Questions, Home", id: "home", items: questions.home },
    { name: "Questions, How It Works", id: "sending", items: questions.sending },
    { name: "Questions, Pricing", id: "pricing", items: questions.pricing },
  ];
  const written: Omit<OldNumber, "words">[] = [
    ...Object.entries(seo).flatMap(([path, { title, description }]) => {
      const href = `/admin/search?page=${encodeURIComponent(path)}`;
      return [
        { place: `Search results, title of ${pathName({ services }, path)}`, text: title, href },
        { place: `Search results, description of ${pathName({ services }, path)}`, text: description, href },
      ];
    }),
    ...lists.flatMap(({ name, id, items }) =>
      items.map(({ question, answer, auto }) => ({ place: name, text: auto ? question : `${question} ${answer}`, href: `/admin/questions?list=${id}` })),
    ),
    ...services.flatMap(({ slug, name, questions: own }) =>
      own.map(([question, answer]) => ({ place: `Questions, ${name}`, text: `${question} ${answer}`, href: `/admin/questions?list=${slug}` })),
    ),
    ...textFields.map(({ key, page }) => ({
      place: `Texts, ${pageName(page)}`,
      text: text[key],
      href: `/admin/pages?page=${page}`,
    })),
    { place: "Prices, larger volumes", text: `${pricing.customTitle} ${pricing.customText}`, href: "" },
  ];
  return written.flatMap((entry) => {
    const words = [...new Set(oldIn(entry.text))];
    return words.length ? [{ ...entry, words }] : [];
  });
}

/** What the prices become when all of them go up or down */
export const newPrice = (price: number, { direction, unit, amount }: PriceChange) =>
  Math.max(0, Math.round(price + (direction === "up" ? 1 : -1) * (unit === "percent" ? (price * amount) / 100 : amount)));
export type PriceChange = { direction: "up" | "down"; unit: "percent" | "rupees"; amount: number };
