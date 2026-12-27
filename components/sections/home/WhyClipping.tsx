"use client";

import clsx from "clsx";
import { useText } from "@/components/cms/SiteProvider";
import { withCaption } from "@/components/ui/withCaption";

const DAYS = 30;
/** One long video a week: four of the thirty days */
const isWeekly = (day: number) => day % 7 === 2;

/** Why it is worth it, in one low strip: a month with only long videos above a month with clips of them */
export function WhyClipping() {
  const text = useText();
  return (
    <section className="container-sm my-section">
      <div className="grid items-center gap-x-fluid-2xl gap-y-6 rounded-lg bg-ink-500 px-[clamp(1.25rem,3vw,3.5rem)] py-[clamp(1.5rem,2.4vw,2.75rem)] text-white sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div>
          <h2 className="heading-md leading-tight font-semibold text-balance">{withCaption(text("home.why.title"))}</h2>
          <p className="text-lg mt-2 leading-snug font-normal text-balance opacity-75 max-sm:text-[1rem]">{text("home.why.text")}</p>
        </div>
        <div className="grid gap-[clamp(1rem,1.5vw,1.5rem)]">
          <Month name="home.why.long" isOn={isWeekly} dayClassName="bg-white" />
          <Month name="home.why.clips" isOn={() => true} dayClassName="bg-accent" />
        </div>
      </div>
    </section>
  );
}

type MonthProps = {
  /** The start of its texts in lib/cms/texts.ts */
  name: string;
  isOn: (day: number) => boolean;
  /** The color of a day with a post */
  dayClassName: string;
};

function Month({ name, isOn, dayClassName }: MonthProps) {
  const text = useText();
  return (
    <div>
      <p className="text-lg mb-2 flex flex-wrap justify-between gap-x-4 leading-tight font-normal max-sm:text-[0.9375rem]">
        <span className="font-semibold">{text(`${name}.title`)}</span>
        <span className="opacity-75">{text(`${name}.text`)}</span>
      </p>
      <div className="grid grid-cols-30 gap-[clamp(0.125rem,0.35vw,0.375rem)]" aria-hidden="true">
        {Array.from({ length: DAYS }, (_, day) => (
          <span key={day} className={clsx("aspect-9/16 rounded-[24%/13.5%]", isOn(day) ? dayClassName : "bg-current/15")} />
        ))}
      </div>
    </div>
  );
}
