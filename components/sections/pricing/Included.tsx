import { Info } from "lucide-react";
import { extrasNote, included } from "@/content/pricing";

/** What every plan includes, and what may cost extra */
export const Included = () => (
  <section id="included" className="container-sm">
    <div className="surface white py-fluid-2xl max-md:py-fluid-lg">
      <h2 className="heading-md mb-fluid-xl text-center text-pretty text-forest-500">Included in every plan</h2>
      <ul className="grid list-none grid-cols-1 gap-x-gutter gap-y-fluid-md p-0 sm:grid-cols-2">
        {included.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-neutral-300 text-forest-500">
              <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="text-lg text-forest-500">{title}</h3>
              <p className="text-md max-w-[44ch] leading-[135%] text-pretty text-forest-300">{text}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-md mt-fluid-xl flex items-start gap-3 rounded-md bg-neutral-300 p-fluid-sm leading-[135%] text-pretty text-forest-300">
        <Info className="mt-px size-5 shrink-0 text-forest-500" strokeWidth={1.75} aria-hidden="true" />
        {extrasNote}
      </p>
    </div>
  </section>
);
