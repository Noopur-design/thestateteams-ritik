import { Check } from "lucide-react";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { MakeItTogetherScene } from "./MakeItTogetherScene";

type MakeItTogetherProps = {
  text: string;
  button: { href: string; label: string };
  /** Short lines with a check mark, in rows of three */
  points: string[];
};

/** Dark block about working together: an animation, a text with a button and a list of points */
export const MakeItTogether = ({ text, button, points }: MakeItTogetherProps) => (
  <section className="container-sm my-fluid-xl" data-header-theme="primary">
    <div className="overflow-hidden rounded-lg bg-forest-500 text-white selection:bg-neutral-300! selection:text-forest-500! max-md:pb-fluid-2xl md:pb-container-sm">
      <h2 className="sr-only">Make it together</h2>
      <MakeItTogetherScene />
      <div className="pointer-events-none relative z-10 mx-auto -mt-fluid-3xl flex flex-col items-center gap-fluid-md px-container-sm text-center sm:-mt-fluid-5xl md:-mt-fluid-4xl xl:-mt-fluid-5xl 4xl:-mt-fluid-6xl">
        <p className="text-lg max-w-[34ch] text-pretty">{text}</p>
        <Button href={button.href} variant="slate" className="pointer-events-auto">
          <span>{button.label}</span>
        </Button>
      </div>
      <ul className="mt-fluid-4xl grid list-none grid-cols-1 gap-gutter gap-y-0 p-0 px-container-sm md:grid-cols-3">
        {points.map((point, i) => (
          <li
            key={point}
            className="group/item -mt-px flex items-center gap-3 border-y border-forest-300 py-fluid-sm"
            data-scroll=""
            data-scroll-offset="10%"
            style={{ "--stagger-index": (i % 3) + 1 } as CSSProperties}
          >
            <span
              className="flex size-7 shrink-0 origin-center items-center justify-center rounded-full bg-forest-300 group-[.is-inview]/item:scale-100 motion-safe:scale-0 motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-bounce motion-safe:md:delay-[calc(var(--stagger-index)*100ms)]"
              aria-hidden="true"
            >
              <Check className="size-4 text-white" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="text-lg text-pretty group-[.is-inview]/item:translate-x-0 group-[.is-inview]/item:opacity-100 motion-safe:translate-x-5 motion-safe:opacity-0 motion-safe:transition-[translate,opacity] motion-safe:duration-500 motion-safe:ease-out motion-safe:md:delay-[calc(var(--stagger-index)*100ms)]">
              {point}
            </span>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
