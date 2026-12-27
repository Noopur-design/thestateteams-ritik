import { expect, test } from "vitest";
import { pricing } from "@/content/pricing";
import { answerTo, clipsOf, daysOf, isTrialChoice, monthlySaving, monthlyTotal, rupees, trialAskedFor, trialChoice, trialDelivery } from "@/lib/cms/pricing";
import type { Question } from "@/lib/cms/types";

const [first, second] = pricing.plans;
const question = (auto?: Question["auto"]) => ({ question: "?", answer: "Written by hand", auto }) as Question;

test("a month costs the clips times the price per clip", () => {
  expect([monthlyTotal(first, 0), monthlyTotal(first, 1)]).toEqual([first.clips * first.prices[0], first.clips * first.prices[1]]);
  expect(monthlySaving(pricing, first)).toBe(0);
  expect(monthlySaving(pricing, second)).toBe((first.prices[0] - second.prices[0]) * second.clips);
  // A larger plan that costs more per clip saves nothing, and never less than nothing
  expect(monthlySaving(pricing, { ...second, prices: [9999, 9999] })).toBe(0);
});

test("amounts and counts are written correctly", () => {
  expect([rupees(139_500), clipsOf(1), clipsOf(3), daysOf(1), daysOf(0)]).toEqual(["₹1,39,500", "1 clip", "3 clips", "1 day", "0 days"]);
});

test("the trial that was asked for is read from the form, also after it has changed", () => {
  const [choice, delivery] = [trialChoice(pricing.trial), trialDelivery(pricing.trial)];
  expect([isTrialChoice(choice), isTrialChoice("100 clips")]).toEqual([true, false]);
  const later = { ...pricing.trial, clips: 5, days: 9, price: 1999 };
  expect(trialAskedFor(choice, delivery, later)).toMatchObject({ clips: pricing.trial.clips, days: pricing.trial.days, price: pricing.trial.price });
  expect(trialAskedFor("Trial, 3 clips", "2 days, ₹1,299", later).price).toBe(1299);
  expect(trialAskedFor("nonsense", "", later)).toEqual(later);
});

test("answers about prices follow from the plans", () => {
  expect(answerTo(question(), pricing)).toBe("Written by hand");
  expect(answerTo(question("monthly"), pricing)).toContain(rupees(monthlyTotal(first, 0)));
  expect(answerTo(question("extras"), pricing)).toBe(pricing.extrasNote);
  expect(answerTo(question("trial"), pricing)).toContain(rupees(pricing.trial.price));
  // One plan only: there is no smallest one, and nothing to compare
  const single = answerTo(question("speeds"), { ...pricing, plans: [first] });
  expect(single).not.toContain(", for");
  expect(answerTo(question("trial"), { ...pricing, plans: [] })).toBe("Written by hand");
});
