import clsx from "clsx";
import { Button } from "@/components/ui/Button";
import { contactTeam, getStarted } from "@/content/links";
import { customPlan, planLink, plans, pricePerMonth, rupees, type Plan } from "@/content/pricing";

/** One small block stands for this many clips */
export const CLIPS_PER_BLOCK = 10;
const MAX_BLOCKS = Math.max(...plans.map(({ clips }) => clips)) / CLIPS_PER_BLOCK;

/** One plan: how many clips, and what they cost per month and per clip */
export const PlanCard = (plan: Plan) => {
  const { id, name, text, clips, pricePerClip, color } = plan;
  return (
    <article id={id} className="relative flex h-full flex-col gap-fluid-lg rounded-lg bg-white p-fluid-md text-forest-500">
      <div className="max-w-[48ch]">
        <h3 className="heading-md">{name}</h3>
        <p className="text-lg mt-fluid-xs text-pretty text-forest-300">{text}</p>
      </div>
      <div className="mt-auto flex flex-col gap-fluid-sm">
        <Blocks count={clips / CLIPS_PER_BLOCK} color={color} />
        <p className="heading-sm font-semibold">{clips} clips/month</p>
        <div className="border-t border-grey-300 pt-fluid-sm">
          <p className="flex flex-wrap items-end gap-x-3">
            <span className="heading-xl">{pricePerMonth(plan)}</span>
            <span className="text-md mb-1 text-forest-300">per month</span>
          </p>
          <p className="text-lg mt-1 text-forest-300">{rupees(pricePerClip)} per clip</p>
        </div>
        <Button href={planLink(id)} fullWidth aria-label={`${getStarted.label} with ${name}`}>
          <span>{getStarted.label}</span>
        </Button>
      </div>
    </article>
  );
};

/** The size of a plan as a pile of small vertical clips. Every pile stands on the same line, so they are easy to compare. */
const Blocks = ({ count, color }: { count: number; color: string }) => (
  <div className="grid max-w-60 grid-cols-10 gap-1" aria-hidden="true">
    {Array.from({ length: MAX_BLOCKS }, (_, i) => (
      <span key={i} className={clsx("aspect-9/16 rounded-[3px]", i < MAX_BLOCKS - count && "invisible max-sm:hidden")} style={{ backgroundColor: color }} />
    ))}
  </div>
);

/** The plan without a fixed price, next to or below the others */
export const CustomPlanCard = () => (
  <article
    id={customPlan.id}
    className="dark relative flex h-full flex-col justify-between gap-fluid-lg rounded-lg bg-forest-500 p-fluid-md text-white selection:bg-neutral-300! selection:text-forest-500! md:flex-row md:items-end"
  >
    <div className="max-w-[36ch]">
      <h3 className="heading-md">{customPlan.name}</h3>
      <p className="text-lg mt-fluid-xs text-pretty text-forest-200">{customPlan.text}</p>
    </div>
    <div>
      <p className="heading-sm font-semibold">{customPlan.clips} clips/month</p>
      <p className="heading-xl mt-1">{customPlan.price}</p>
    </div>
    <Button href={planLink(customPlan.id)} variant="white" className="max-md:w-full">
      <span>{contactTeam.label}</span>
    </Button>
  </article>
);
