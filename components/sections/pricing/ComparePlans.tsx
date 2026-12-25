import clsx from "clsx";
import { Check, Minus } from "lucide-react";
import { Fragment } from "react";
import { Button } from "@/components/ui/Button";
import { SegmentedControls } from "@/components/ui/SegmentedControls";
import { BillingSwitch, Price } from "./Billing";
import { comparison, plans, type Cell, type Plan } from "./plans";

/** All plans side by side. Small screens show one plan at a time, behind tabs. */
export const ComparePlans = () => (
  <section className="bg-forest-500 py-fluid-3xl" data-header-theme="primary">
    <div className="container-sm">
      <div className="hidden md:block">
        <Table />
      </div>
      <div className="md:hidden">
        <h2 className="heading-md text-center text-white">Compare plans</h2>
        <SegmentedControls
          label="Plan"
          tabs={plans.map(({ name }) => name)}
          panels={plans.map((plan, i) => (
            <PlanList key={plan.name} plan={plan} column={i} />
          ))}
          className="mt-fluid-md w-full"
          trackClassName="w-full bg-neutral-500"
          panelClassName="mt-fluid-md"
        >
          <div className="mt-fluid-lg flex justify-center">
            <BillingSwitch />
          </div>
        </SegmentedControls>
      </div>
    </div>
  </section>
);

const Line = () => <hr className="my-fluid-md border-forest-200/30" />;

const PlanPrice = ({ price }: Pick<Plan, "price">) =>
  price === undefined ? (
    <span className="heading-sm">Talk to us</span>
  ) : (
    <div className="inline-flex flex-wrap items-baseline justify-center">
      <span className="heading-sm">
        <Price perMonth={price} />
      </span>
      <span className="text-md ml-2 font-normal text-forest-200">per month</span>
    </div>
  );

function Value({ value, className }: { value: Cell; className: string }) {
  const Icon = value ? Check : Minus;
  return (
    <span className={clsx("inline-flex min-h-5 items-center justify-center text-forest-200", className)}>
      {typeof value === "string" ? (
        value
      ) : (
        <>
          <Icon className="size-6 text-white" strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">{value ? "Included" : "Not included"}</span>
        </>
      )}
    </span>
  );
}

const Table = () => (
  <>
    <div className="mb-fluid-md flex justify-center">
      <BillingSwitch />
    </div>
    <div className="grid grid-cols-12 gap-gutter">
      <h2 className="heading-sm col-span-6 text-white">Compare plans</h2>
      {plans.map(({ name }) => (
        <p key={name} className="text-lg col-span-3 self-center text-center text-forest-200">
          {name}
        </p>
      ))}
    </div>
    <Line />
    <div className="grid grid-cols-12 items-center gap-gutter">
      <h3 className="heading-sm col-span-6 text-white">Price</h3>
      {plans.map(({ name, price }) => (
        <div key={name} className="col-span-3 text-center text-white">
          <PlanPrice price={price} />
        </div>
      ))}
    </div>
    {comparison.map(({ title, rows }) => (
      <Fragment key={title}>
        <Line />
        <h3 className="heading-sm mb-fluid-sm text-white">{title}</h3>
        <div className="flex flex-col gap-4">
          {rows.map(({ label, values }) => (
            <div key={label} className="grid grid-cols-12 items-center gap-gutter">
              <p className="text-lg col-span-6 text-white">{label}</p>
              {values.map((value, i) => (
                <Value key={i} value={value} className="text-lg col-span-3 text-center" />
              ))}
            </div>
          ))}
        </div>
      </Fragment>
    ))}
    <div className="mt-fluid-lg grid grid-cols-12 gap-gutter">
      {plans.map(({ name, button }, i) => (
        <div key={name} className={clsx("col-span-3", i === 0 && "col-start-7")}>
          <Button href={button.href} variant="white" fullWidth>
            <span>{button.label}</span>
          </Button>
        </div>
      ))}
    </div>
  </>
);

const PlanList = ({ plan: { price, button }, column }: { plan: Plan; column: number }) => (
  <>
    <div className="flex items-center justify-between gap-4">
      <h3 className="heading-sm text-white">Price</h3>
      <div className="text-right text-white">
        <PlanPrice price={price} />
      </div>
    </div>
    {comparison.map(({ title, rows }) => (
      <Fragment key={title}>
        <Line />
        <h3 className="heading-sm mb-fluid-sm text-white">{title}</h3>
        <ul className="flex list-none flex-col gap-3 p-0">
          {rows.map(({ label, values }) => (
            <li key={label} className="flex items-center justify-between gap-5">
              <span className="text-md text-white">{label}</span>
              <Value value={values[column]} className="text-md shrink-0 text-right" />
            </li>
          ))}
        </ul>
      </Fragment>
    ))}
    <div className="mt-fluid-md">
      <Button href={button.href} variant="white" fullWidth>
        <span>{button.label}</span>
      </Button>
    </div>
  </>
);
