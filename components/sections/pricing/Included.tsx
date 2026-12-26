import { included } from "@/content/pricing";

/** What every plan includes, in two short rows */
export const Included = () => (
  <section id="included" className="container-sm mt-fluid-lg">
    <h2 className="text-md-medium mb-fluid-sm text-ink-300">Included in every plan</h2>
    <ul className="grid list-none grid-cols-2 gap-x-gutter gap-y-4 p-0 lg:grid-cols-4">
      {included.map(({ icon: Icon, title }) => (
        <li key={title} className="text-lg flex items-center gap-3">
          <Icon className="size-6 shrink-0 text-accent-deep" strokeWidth={1.75} aria-hidden="true" />
          {title}
        </li>
      ))}
    </ul>
  </section>
);
