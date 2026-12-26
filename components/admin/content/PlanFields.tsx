"use client";

import { useAdmin } from "@/components/admin/AdminProvider";
import { NumberInput, TextInput, Toggle } from "@/components/admin/ui";
import { monthlyTotal, rupees, type Speed } from "@/lib/cms/pricing";
import type { Plan } from "@/lib/cms/types";
import { mistakesIn } from "./price-checks";

const withOne = (pair: [number, number], index: Speed, value: number): [number, number] => (index ? [pair[0], value] : [value, pair[1]]);

/** The fields of one plan. The monthly totals are worked out while typing. */
export function PlanFields({ plan, set, onRecommend }: { plan: Plan; set: (plan: Plan) => void; onRecommend: (isRecommended: boolean) => void }) {
  const { pricing } = useAdmin().site;
  const mistakes = mistakesIn(plan, pricing);
  const perDay = Math.round((plan.clips / 30) * 10) / 10;
  return (
    <>
      {mistakes.length > 0 && (
        <ul className="grid list-none gap-1 rounded-[14px] bg-[#fdecea] px-4 py-3 text-[0.875rem] leading-normal text-[#b42318]">
          {mistakes.map((mistake) => (
            <li key={mistake}>{mistake}</li>
          ))}
        </ul>
      )}
      <NumberInput label="Clips a month" step={1} value={plan.clips} onChange={(clips) => set({ ...plan, clips: Math.round(clips) })} className="max-w-48" />
      {pricing.speeds.map((name, i) => {
        const speed = i as Speed;
        return (
          <fieldset key={i} className="rounded-[14px] p-3 ring-1 ring-ink-500/12 ring-inset">
            <legend className="sr-only">{name || `Speed ${i + 1}`}</legend>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <span className="text-[0.9375rem] leading-tight font-semibold" aria-hidden="true">
                {name || `Speed ${i + 1}`}
              </span>
              <output className="text-[0.9375rem] leading-tight tabular-nums">
                <strong className="font-semibold">{rupees(monthlyTotal(plan, speed))}</strong> a month
              </output>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                label="Rupees per clip"
                step={1}
                value={plan.prices[speed]}
                onChange={(price) => set({ ...plan, prices: withOne(plan.prices, speed, Math.round(price)) })}
              />
              <NumberInput
                label="Delivered in days"
                step={1}
                value={plan.days[speed]}
                onChange={(days) => set({ ...plan, days: withOne(plan.days, speed, Math.round(days)) })}
              />
            </div>
          </fieldset>
        );
      })}
      <TextInput
        label="Who it suits"
        value={plan.bestFor}
        onChange={(bestFor) => set({ ...plan, bestFor })}
        error={!plan.bestFor.trim() ? "The card on the pricing page has an empty line here." : undefined}
      />
      <TextInput
        label="Posts a day"
        value={plan.pace}
        onChange={(pace) => set({ ...plan, pace })}
        hint={plan.clips > 0 ? `${plan.clips} clips spread over 30 days are ${perDay} a day.` : undefined}
      />
      <Toggle
        label="Recommended plan"
        hint="It gets a dark card with a green label. Only one plan can have it."
        checked={!!plan.isRecommended}
        onChange={onRecommend}
      />
    </>
  );
}
