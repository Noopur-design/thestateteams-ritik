import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Price } from "./Billing";
import type { Plan } from "./plans";

/** One plan with its price and main features */
export const PlanCard = ({ name, text, price, features, button }: Plan) => (
  <article className="relative flex h-full min-h-[625px] flex-col rounded-lg bg-white p-fluid-md text-forest-500">
    <div className="max-w-[48ch]">
      <h2 className="heading-sm">{name}</h2>
      <p className="heading-xs mt-fluid-sm text-forest-300">{text}</p>
    </div>
    <div className="mt-fluid-sm min-h-14">
      {price === undefined ? (
        <span className="heading-xl">Talk to us</span>
      ) : (
        <div className="flex items-end gap-3">
          <span className="heading-xl">
            <Price perMonth={price} />
          </span>
          <span className="text-md mb-1 text-forest-300">per month</span>
        </div>
      )}
    </div>
    <ul className="mt-fluid-sm flex list-none flex-col gap-3 p-0">
      {features.map((feature) => (
        <li key={feature} className="text-lg flex min-h-6 items-start gap-3 text-forest-300">
          <Check className="mt-1 size-6 shrink-0 text-slate" strokeWidth={1.75} aria-hidden="true" />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
    <div className="mt-auto pt-fluid-md">
      <Button href={button.href} fullWidth>
        <span>{button.label}</span>
      </Button>
    </div>
  </article>
);
