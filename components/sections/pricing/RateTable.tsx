"use client";

import clsx from "clsx";
import type { CSSProperties } from "react";
import { useSite, useText } from "@/components/cms/SiteProvider";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { monthlySaving, monthlyTotal, rupees, type Speed } from "@/lib/cms/pricing";

const amount = "block text-[clamp(0.9375rem,0.55rem+1.5vw,1.875rem)] leading-tight font-semibold tracking-[-0.03em] tabular-nums";
const small = "text-sm mt-1 block font-normal text-ink-300";
const row = "border-t border-ink-500/15 max-sm:grid max-sm:grid-cols-[repeat(var(--plans),minmax(0,1fr))]";
const rowTitle = "py-fluid-sm pr-4 align-top font-normal max-sm:col-span-full max-sm:pb-3";
const cell = "py-fluid-sm align-top max-sm:pt-0";

/** Both delivery speeds next to each other */
export function RateTable() {
  const { pricing } = useSite();
  const { plans, speeds, extrasNote } = pricing;
  const text = useText();
  if (!plans.length) return null;
  return (
    <section className="container-sm my-section">
      <SectionTitle>{text("pricing.table.title")}</SectionTitle>
      {/* Four plans fit next to each other on a phone. With more of them, the table can be pushed sideways. */}
      <div className={plans.length > 4 ? "overflow-x-auto" : undefined}>
        <table
          className={clsx(
            "w-full table-fixed border-collapse text-left max-sm:block",
            plans.length > 4 && "min-w-[calc(var(--plans)*6.5rem)] sm:min-w-[calc(var(--plans)*7.5rem+10rem)]",
          )}
          style={{ "--plans": plans.length } as CSSProperties}
        >
          <thead className="max-sm:block">
            <tr className="text-md text-ink-300 max-sm:grid max-sm:grid-cols-[repeat(var(--plans),minmax(0,1fr))]">
              <th scope="col" className="w-[24%] pb-4 font-medium max-sm:hidden">
                Clips a month
              </th>
              {plans.map(({ clips }, i) => (
                <th key={i} scope="col" className="pb-4 font-medium">
                  {clips}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="max-sm:block">
            {speeds.map((name, i) => (
              <tr key={i} className={row}>
                <th scope="row" className={rowTitle}>
                  <span className="heading-sm block leading-tight font-semibold">{name}</span>
                </th>
                {plans.map((plan, column) => (
                  <td key={column} className={cell}>
                    <span className={amount}>{rupees(monthlyTotal(plan, i as Speed))}</span>
                    <span className={small}>{rupees(plan.prices[i])} each</span>
                    <span className="text-sm mt-0.5 block font-normal text-ink-300">in {plan.days[i]} days</span>
                  </td>
                ))}
              </tr>
            ))}
            <tr className={row}>
              <th scope="row" className={rowTitle}>
                <span className="heading-sm block leading-tight font-semibold max-sm:inline">You save</span>{" "}
                <span className="text-md text-ink-300">against the {plans[0].clips}-clip price</span>
              </th>
              {plans.map((plan, column) => (
                <td key={column} className={cell}>
                  {monthlySaving(pricing, plan) ? (
                    <>
                      <span className={`${amount} text-accent-deep`}>{rupees(monthlySaving(pricing, plan))}</span>
                      <span className={small}>a month</span>
                    </>
                  ) : (
                    <span className="text-ink-300">
                      <span aria-hidden="true">–</span>
                      <span className="sr-only">Nothing</span>
                    </span>
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-md border-t border-ink-500/15 pt-fluid-sm leading-[1.4] text-pretty text-ink-300">
        All prices are per month and in Indian rupees. {extrasNote}
      </p>
    </section>
  );
}
