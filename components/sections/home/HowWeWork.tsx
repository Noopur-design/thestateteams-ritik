import { steps } from "@/content/process";

/** The agency process, as four plain editorial steps — no software mockups. */
export const HowWeWork = () => (
  <section className="container-sm my-fluid-4xl md:my-fluid-5xl">
    <header className="mb-fluid-2xl grid gap-x-gutter gap-y-fluid-sm sm:grid-cols-14">
      <p className="text-sm sm:col-span-14 font-semibold tracking-[0.14em] text-forest-300 uppercase">How we work</p>
      <h2 className="heading-xl sm:col-span-9 max-w-[20ch] text-pretty text-forest-500">A simple, human process from first message to finished clips.</h2>
    </header>
    <ol className="grid list-none gap-x-gutter gap-y-fluid-xl p-0 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map(({ label, title, text }) => (
        <li key={label} className="flex flex-col gap-fluid-sm border-t-2 border-forest-500/15 pt-fluid-md">
          <span className="text-sm font-semibold tracking-[0.1em] text-slate uppercase">{label.replace("Step ", "")}</span>
          <h3 className="heading-sm text-pretty text-forest-500">{title}</h3>
          <p className="text-md leading-[1.5] text-pretty text-forest-300">{text}</p>
        </li>
      ))}
    </ol>
  </section>
);
