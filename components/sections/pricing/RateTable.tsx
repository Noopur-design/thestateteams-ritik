"use client";

import clsx from "clsx";
import { useSite, useText } from "@/components/cms/SiteProvider";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { daysOf, monthlySaving, monthlyTotal, rupees, type Speed } from "@/lib/cms/pricing";

const number = "text-[clamp(0.9375rem,0.55rem+1.5vw,1.875rem)] leading-tight font-semibold tracking-[-0.03em] tabular-nums";
const amount = `block ${number}`;
const small = "text-sm mt-1 block font-normal text-ink-300";
const head = "pr-3 pb-4 align-bottom leading-tight font-medium";
const cell = "py-fluid-sm pr-3 align-top";

/** Every plan with both delivery speeds next to each other */
export function RateTable() {
  const { pricing } = useSite();
  const { plans, speeds, extrasNote } = pricing;
  const text = useText();
  if (!plans.length) return null;
  return (
    <section className="container-sm my-section">
      <SectionTitle>{text("pricing.table.title")}</SectionTitle>
      <table className="w-full table-fixed border-collapse text-left">
        <thead>
          <tr className="text-md text-ink-300">
            <th scope="col" className={clsx(head, "w-[17%] sm:w-1/4")}>
              Clips<span className="max-sm:hidden"> a month</span>
            </th>
            {speeds.map((name, i) => (
              <th key={i} scope="col" className={head}>
                {name}
              </th>
            ))}
            <th scope="col" className={clsx(head, "pr-0")}>
              You save
              <span className="text-sm block font-normal">
                against the <span className="whitespace-nowrap">{plans[0].clips}-clip</span> price
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          {plans.map((plan, i) => (
            <tr key={i} className="border-t border-ink-500/15">
              <th scope="row" className={clsx(cell, number)}>
                {plan.clips}
              </th>
              {speeds.map((name, speed) => (
                <td key={speed} className={cell}>
                  <span className={amount}>{rupees(monthlyTotal(plan, speed as Speed))}</span>
                  <span className={small}>{rupees(plan.prices[speed])} each</span>
                  <span className="text-sm mt-0.5 block font-normal text-ink-300">in {daysOf(plan.days[speed])}</span>
                </td>
              ))}
              <td className={clsx(cell, "pr-0")}>
                {monthlySaving(pricing, plan) ? (
                  <>
                    <span className={clsx(amount, "text-accent-deep")}>{rupees(monthlySaving(pricing, plan))}</span>
                    <span className={small}>a month</span>
                  </>
                ) : (
                  <span className="text-ink-300">
                    <span aria-hidden="true">–</span>
                    <span className="sr-only">Nothing</span>
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-md border-t border-ink-500/15 pt-fluid-sm leading-[1.4] text-pretty text-ink-300">
        The prices of the plans are per month and in Indian rupees. {extrasNote}
      </p>
    </section>
  );
}
