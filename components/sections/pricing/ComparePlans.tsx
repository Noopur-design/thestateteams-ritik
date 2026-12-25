import clsx from "clsx";
import { Check } from "lucide-react";
import { Fragment } from "react";
import { Button } from "@/components/ui/Button";
import { SegmentedControls } from "@/components/ui/SegmentedControls";
import { contactTeam, getStarted } from "@/content/links";
import { customPlan, extrasNote, included, planLink, plans, pricePerMonth, rupees } from "@/content/pricing";

const columns = [
  ...plans.map((plan) => ({
    id: plan.id,
    name: plan.name,
    price: pricePerMonth(plan),
    clips: String(plan.clips),
    pricePerClip: rupees(plan.pricePerClip),
    button: getStarted.label,
  })),
  { ...customPlan, pricePerClip: "Custom", button: contactTeam.label },
];
type Column = (typeof columns)[number];

/** A text, or `true` for a check mark. One value for each plan. */
type Row = { label: string; value: (plan: Column) => string | true };

const comparison: { title: string; rows: Row[] }[] = [
  {
    title: "Volume",
    rows: [
      { label: "Finished clips per month", value: ({ clips }) => clips },
      { label: "Price per clip", value: ({ pricePerClip }) => pricePerClip },
    ],
  },
  { title: "Production", rows: included.map(({ title }) => ({ label: title, value: () => true })) },
];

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
          tabs={columns.map(({ name }) => name)}
          panels={columns.map((plan) => (
            <PlanList key={plan.id} plan={plan} />
          ))}
          className="mt-fluid-md w-full"
          trackClassName="w-full overflow-x-auto bg-neutral-500 [scrollbar-width:none]"
          tabClassName="grow px-2.5 text-sm"
          panelClassName="mt-fluid-md"
        />
      </div>
      <p className="text-md mt-fluid-lg max-w-[70ch] leading-[135%] text-pretty text-forest-200">{extrasNote}</p>
    </div>
  </section>
);

const Line = () => <hr className="my-fluid-md border-forest-200/30" />;

function Value({ value, className }: { value: string | true; className: string }) {
  return (
    <span className={clsx("inline-flex min-h-5 items-center justify-center text-forest-200", className)}>
      {value === true ? (
        <>
          <Check className="size-6 text-white" strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">Included</span>
        </>
      ) : (
        value
      )}
    </span>
  );
}

const row = "grid grid-cols-[1.6fr_repeat(5,minmax(0,1fr))] items-center gap-gutter";

const Table = () => (
  <>
    <div className={row}>
      <h2 className="heading-sm text-white">Compare plans</h2>
      {columns.map(({ id, name }) => (
        <p key={id} className="text-lg text-center text-forest-200">
          {name}
        </p>
      ))}
    </div>
    <Line />
    <div className={row}>
      <h3 className="heading-sm text-white">Price per month</h3>
      {columns.map(({ id, price }) => (
        <p key={id} className="heading-sm text-center text-white">
          {price}
        </p>
      ))}
    </div>
    {comparison.map(({ title, rows }) => (
      <Fragment key={title}>
        <Line />
        <h3 className="heading-sm mb-fluid-sm text-white">{title}</h3>
        <div className="flex flex-col gap-4">
          {rows.map(({ label, value }) => (
            <div key={label} className={row}>
              <p className="text-lg text-white">{label}</p>
              {columns.map((plan) => (
                <Value key={plan.id} value={value(plan)} className="text-lg text-center" />
              ))}
            </div>
          ))}
        </div>
      </Fragment>
    ))}
    <div className={clsx(row, "mt-fluid-lg")}>
      <span />
      {columns.map(({ id, name, button }) => (
        <Button key={id} href={planLink(id)} variant="white" size="sm" fullWidth aria-label={`${button} about ${name}`}>
          <span>{button}</span>
        </Button>
      ))}
    </div>
  </>
);

const PlanList = ({ plan }: { plan: Column }) => (
  <>
    <div className="flex items-center justify-between gap-4 text-white">
      <h3 className="heading-sm">Price per month</h3>
      <p className="heading-sm text-right">{plan.price}</p>
    </div>
    {comparison.map(({ title, rows }) => (
      <Fragment key={title}>
        <Line />
        <h3 className="heading-sm mb-fluid-sm text-white">{title}</h3>
        <ul className="flex list-none flex-col gap-3 p-0">
          {rows.map(({ label, value }) => (
            <li key={label} className="flex items-center justify-between gap-5">
              <span className="text-md text-white">{label}</span>
              <Value value={value(plan)} className="text-md shrink-0 text-right" />
            </li>
          ))}
        </ul>
      </Fragment>
    ))}
    <div className="mt-fluid-md">
      <Button href={planLink(plan.id)} variant="white" fullWidth>
        <span>{plan.button}</span>
      </Button>
    </div>
  </>
);
