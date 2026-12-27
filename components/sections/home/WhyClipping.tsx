"use client";

import clsx from "clsx";
import { useText } from "@/components/cms/SiteProvider";
import { withCaption } from "@/components/ui/withCaption";

const DAYS = 30;
/** One long video a week: four of the thirty days */
const isWeekly = (day: number) => day % 7 === 2;

/** Why it is worth it: a month with only long videos, next to a month with clips of them */
export function WhyClipping() {
  const text = useText();
  return (
    <section className="container-sm my-section">
      <header className="mb-fluid-lg grid items-end gap-x-fluid-lg gap-y-fluid-sm sm:grid-cols-2">
        <h2 className="heading-title max-w-[13ch] text-balance">{withCaption(text("home.why.title"))}</h2>
        <p className="heading-xs max-w-[34ch] text-pretty text-ink-300 sm:pl-[clamp(1.25rem,2.6vw,3rem)]">{text("home.why.text")}</p>
      </header>
      <div className="grid gap-gutter max-sm:gap-3 sm:grid-cols-2">
        <Month name="home.why.long" isOn={isWeekly} className="bg-white" dayClassName="bg-ink-500" />
        <Month name="home.why.clips" isOn={() => true} className="bg-ink-500 text-white" dayClassName="bg-accent" />
      </div>
    </section>
  );
}

type MonthProps = {
  /** The start of its texts in lib/cms/texts.ts */
  name: string;
  isOn: (day: number) => boolean;
  className: string;
  /** The color of a day with a post */
  dayClassName: string;
};

function Month({ name, isOn, className, dayClassName }: MonthProps) {
  const text = useText();
  const lines = [1, 2, 3].map((line) => text(`${name}.${line}`)).filter(Boolean);
  return (
    <div className={clsx("rounded-lg p-[clamp(1.25rem,2.6vw,3rem)]", className)}>
      <h3 className="heading-md leading-tight font-semibold text-balance">{text(`${name}.title`)}</h3>
      <p className="text-lg mt-1.5 leading-snug font-normal opacity-75">{text(`${name}.text`)}</p>
      <div className="my-fluid-md grid grid-cols-10 gap-[clamp(0.3125rem,0.7vw,0.75rem)] max-sm:my-5 max-sm:grid-cols-15" aria-hidden="true">
        {Array.from({ length: DAYS }, (_, day) => (
          <span key={day} className={clsx("aspect-9/16 rounded-[22%/12.4%]", isOn(day) ? dayClassName : "bg-current/10")} />
        ))}
      </div>
      <ul className="list-none p-0">
        {lines.map((line) => (
          <li
            key={line}
            className="text-lg border-t border-current/15 max-sm:text-[1rem] py-[clamp(0.75rem,1.1vw,1.125rem)] leading-snug font-normal text-pretty last:pb-0"
          >
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}
