import clsx from "clsx";
import { Check } from "lucide-react";
import { Fragment } from "react";
import { Button } from "@/components/ui/Button";
import { SegmentedControls } from "@/components/ui/SegmentedControls";
import { clipTiers, customTier, extrasNote, included, monthlyTotal, planLink, rupees, tierOf } from "@/content/pricing";
import { contactTeam, getStarted } from "@/content/links";

type Column = {
  key: string;
  name: string;
  standardTotal: string;
  standardPer: string;
  priorityTotal: string;
  priorityPer: string;
  link: string;
  button: string;
};

const columns: Column[] = [
  ...clipTiers.map((clips) => ({
    key: String(clips),
    name: `${clips} clips`,
    standardTotal: rupees(monthlyTotal(tierOf(0, clips))),
    standardPer: `${rupees(tierOf(0, clips).pricePerClip)}/clip`,
    priorityTotal: rupees(monthlyTotal(tierOf(1, clips))),
    priorityPer: `${rupees(tierOf(1, clips).pricePerClip)}/clip`,
    link: planLink(clips),
    button: getStarted.label,
  })),
  {
    key: "custom",
    name: `${customTier.clips} clips`,
    standardTotal: "Custom",
    standardPer: "Custom",
    priorityTotal: "Custom",
    priorityPer: "Custom",
    link: planLink("custom"),
    button: contactTeam.label,
  },
];

type Row = { label: string; value: (plan: Column) => string | true };

const groups: { title: string; accent: string; rows: Row[] }[] = [
  {
    title: "Standard · 30-day delivery",
    accent: "var(--color-cyan)",
    rows: [
      { label: "Price per month", value: ({ standardTotal }) => standardTotal },
      { label: "Price per clip", value: ({ standardPer }) => standardPer },
    ],
  },
  {
    title: "Priority · 15-day delivery",
    accent: "var(--color-coral)",
    rows: [
      { label: "Price per month", value: ({ priorityTotal }) => priorityTotal },
      { label: "Price per clip", value: ({ priorityPer }) => priorityPer },
    ],
  },
  { title: "Included in every plan", accent: "var(--color-white)", rows: included.map(({ title }) => ({ label: title, value: () => true as const })) },
];

/** Every plan side by side, with both delivery speeds. Small screens show one volume at a time, behind tabs. */
export const ComparePlans = () => (
  <section className="bg-forest-500 py-fluid-3xl" data-header-theme="primary">
    <div className="container-sm">
      <div className="hidden md:block">
        <Table />
      </div>
      <div className="md:hidden">
        <h2 className="heading-md text-center text-white">Compare plans</h2>
        <SegmentedControls
          label="Volume"
          tabs={columns.map(({ name }) => name)}
          panels={columns.map((plan) => (
            <PlanList key={plan.key} plan={plan} />
          ))}
          className="mt-fluid-md w-full"
          trackClassName="w-full overflow-x-auto bg-neutral-500 [scrollbar-width:none]"
          tabClassName="grow px-2.5 text-sm text-forest-500 aria-selected:text-white"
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
          <Check className="size-6 text-slate" strokeWidth={2} aria-hidden="true" />
          <span className="sr-only">Included</span>
        </>
      ) : (
        value
      )}
    </span>
  );
}

const Chip = ({ accent, children }: { accent: string; children: string }) => (
  <span className="heading-sm inline-flex items-center gap-2.5 text-white">
    <span className="size-3 rounded-full" style={{ backgroundColor: accent }} aria-hidden="true" />
    {children}
  </span>
);

const row = "grid grid-cols-[1.6fr_repeat(5,minmax(0,1fr))] items-center gap-gutter";

const Table = () => (
  <>
    <div className={row}>
      <h2 className="heading-sm text-white">Compare plans</h2>
      {columns.map(({ key, name }) => (
        <p key={key} className="text-lg text-center font-medium text-white">
          {name}
        </p>
      ))}
    </div>
    {groups.map(({ title, accent, rows }) => (
      <Fragment key={title}>
        <Line />
        <div className="mb-fluid-sm">
          <Chip accent={accent}>{title}</Chip>
        </div>
        <div className="flex flex-col gap-4">
          {rows.map(({ label, value }) => (
            <div key={label} className={row}>
              <p className="text-lg text-forest-200">{label}</p>
              {columns.map((plan) => (
                <Value key={plan.key} value={value(plan)} className="text-lg text-center" />
              ))}
            </div>
          ))}
        </div>
      </Fragment>
    ))}
    <div className={clsx(row, "mt-fluid-lg")}>
      <span />
      {columns.map(({ key, name, link, button }) => (
        <Button key={key} href={link} variant="slate" size="sm" fullWidth aria-label={`${button} about ${name}`}>
          <span>{button}</span>
        </Button>
      ))}
    </div>
  </>
);

const PlanList = ({ plan }: { plan: Column }) => (
  <>
    {groups.map(({ title, accent, rows }) => (
      <Fragment key={title}>
        <div className="mb-fluid-sm">
          <Chip accent={accent}>{title}</Chip>
        </div>
        <ul className="flex list-none flex-col gap-3 p-0">
          {rows.map(({ label, value }) => (
            <li key={label} className="flex items-center justify-between gap-5">
              <span className="text-md text-forest-200">{label}</span>
              <Value value={value(plan)} className="text-md shrink-0 text-right" />
            </li>
          ))}
        </ul>
        <Line />
      </Fragment>
    ))}
    <Button href={plan.link} variant="slate" fullWidth>
      <span>{plan.button}</span>
    </Button>
  </>
);
