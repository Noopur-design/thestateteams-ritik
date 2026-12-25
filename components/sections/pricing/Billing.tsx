"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { SegmentedControls } from "@/components/ui/SegmentedControls";

const ANNUAL_DISCOUNT = 11;

const BillingContext = createContext({ isAnnual: false, setAnnual: (_: boolean) => {} });

/** Remembers whether prices are shown for monthly or annual billing. All switches and prices inside follow it. */
export function BillingProvider({ children }: { children: ReactNode }) {
  const [isAnnual, setAnnual] = useState(false);
  return <BillingContext value={{ isAnnual, setAnnual }}>{children}</BillingContext>;
}

/** Switches between monthly and annual prices */
export function BillingSwitch() {
  const { isAnnual, setAnnual } = useContext(BillingContext);
  return (
    <SegmentedControls
      label="Billing"
      compact
      tabs={[
        "Monthly",
        <>
          Annual <span className="ml-2 text-slate">{`-${ANNUAL_DISCOUNT}%`}</span>
        </>,
      ]}
      selected={isAnnual ? 1 : 0}
      onSelect={(index) => setAnnual(index === 1)}
    />
  );
}

/** A monthly price in dollars, lower when annual billing is chosen */
export function Price({ perMonth }: { perMonth: number }) {
  const { isAnnual } = useContext(BillingContext);
  const amount = isAnnual ? perMonth * (1 - ANNUAL_DISCOUNT / 100) : perMonth;
  const digits = Number.isInteger(amount) ? 0 : 2;
  return `$${new Intl.NumberFormat("en-US", { minimumFractionDigits: digits, maximumFractionDigits: 2 }).format(amount)}`;
}
