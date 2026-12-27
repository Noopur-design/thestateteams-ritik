"use client";

import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, NumberInput, Select, Sheet, Tabs } from "@/components/admin/ui";
import { monthlyTotal, rupees, type Speed } from "@/lib/cms/pricing";
import type { Plan, Pricing } from "@/lib/cms/types";
import { newPrice, type PriceChange } from "./price-checks";

type Which = "both" | "0" | "1";
const speedsOf: Speed[] = [0, 1];

/** Raises or lowers all prices in one go, and shows the result before anything changes */
export function ChangePrices({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <Sheet title="Change all prices" isOpen={isOpen} onClose={onClose}>
      <PriceForm onClose={onClose} />
    </Sheet>
  );
}

function PriceForm({ onClose }: { onClose: () => void }) {
  const { site, change, toast, me } = useAdmin();
  const { plans, speeds } = site.pricing;
  const [how, setHow] = useState<PriceChange>({ direction: "up", unit: "percent", amount: 0 });
  const [which, setWhich] = useState<Which>("both");
  const isMeant = (speed: Speed) => which === "both" || which === String(speed);
  const next = (plan: Plan): Plan => ({
    ...plan,
    prices: speedsOf.map((speed) => (isMeant(speed) ? newPrice(plan.prices[speed], how) : plan.prices[speed])) as Plan["prices"],
  });
  const rows = plans.flatMap((plan) => speedsOf.filter(isMeant).map((speed) => ({ plan, speed, after: next(plan) })));
  const isTooLow = rows.some(({ after, speed }) => !after.prices[speed]);
  const isReversed = plans.map(next).some(({ prices }) => prices[1] <= prices[0]);
  const isSame = rows.every(({ plan, after, speed }) => plan.prices[speed] === after.prices[speed]);
  const size = how.unit === "percent" ? `${how.amount} percent` : rupees(how.amount);

  const apply = () => {
    change(
      "pricing",
      (pricing: Pricing) => ({ ...pricing, plans: pricing.plans.map(next) }),
      `${how.direction === "up" ? "Raised" : "Lowered"} ${which === "both" ? "all prices" : `the ${speeds[Number(which)]} prices`} by ${size}`,
    );
    if (me.role !== "viewer") toast("The new prices are in the draft. Publish to show them on the site.");
    onClose();
  };

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <Tabs
          label="Direction"
          items={[
            { value: "up", label: "Raise" },
            { value: "down", label: "Lower" },
          ]}
          value={how.direction}
          onChange={(direction) => setHow({ ...how, direction })}
        />
        <Tabs
          label="Unit"
          items={[
            { value: "percent", label: "By percent" },
            { value: "rupees", label: "By rupees" },
          ]}
          value={how.unit}
          onChange={(unit) => setHow({ ...how, unit })}
        />
      </div>
      <div className="grid gap-4 xs:grid-cols-2">
        <NumberInput
          label={how.unit === "percent" ? "How many percent" : "How many rupees per clip"}
          value={how.amount}
          onChange={(amount) => setHow({ ...how, amount })}
          hint="Results are rounded to whole rupees. The trial keeps its price."
        />
        <Select
          label="Which prices"
          value={which}
          onChange={setWhich}
          options={[
            { value: "both", label: "Both speeds" },
            { value: "0", label: `Only ${speeds[0]}` },
            { value: "1", label: `Only ${speeds[1]}` },
          ]}
        />
      </div>
      <table className="w-full border-collapse text-left text-[0.9375rem] tabular-nums">
        <caption className="sr-only">Prices now and after the change</caption>
        <thead className="text-[0.8125rem] text-ink-300">
          <tr>
            <th scope="col" className="py-2 pr-3 font-medium">
              Plan
            </th>
            <th scope="col" className="py-2 pr-3 text-right font-medium">
              Now
            </th>
            <th scope="col" className="py-2 pr-3 text-right font-medium">
              New
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              A month
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ plan, speed, after }) => (
            <tr key={`${plans.indexOf(plan)}-${speed}`} className="border-t border-ink-500/10">
              <th scope="row" className="py-2 pr-3 leading-tight font-medium">
                {plan.clips} clips <span className="font-normal text-ink-300 max-xs:block">{speeds[speed]}</span>
              </th>
              <td className="py-2 pr-3 text-right text-ink-300">{rupees(plan.prices[speed])}</td>
              <td className="py-2 pr-3 text-right font-semibold">{rupees(after.prices[speed])}</td>
              <td className="py-2 text-right">{rupees(monthlyTotal(after, speed))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {(isTooLow || isReversed) && (
        <p className="rounded-[14px] bg-[#fdecea] px-4 py-3 text-[0.875rem] leading-normal text-[#b42318]">
          {isTooLow
            ? "This lowers a price to 0. Choose a smaller amount."
            : `With this change, ${speeds[1]} no longer costs more than ${speeds[0]} in every plan.`}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn tone="main" disabled={isSame || isTooLow} onClick={apply}>
          Use the new prices
        </Btn>
      </div>
    </div>
  );
}
