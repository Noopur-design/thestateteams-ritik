/** Steps in order, with a thin line between them: the title on the left, the text on the right */
export const StepList = ({ items }: { items: { title: string; text: string }[] }) => (
  <ol className="list-none p-0">
    {items.map(({ title, text }, i) => (
      <li
        key={i}
        className="grid gap-x-fluid-xl gap-y-2 border-t border-ink-500/15 py-fluid-md last:border-b md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-baseline"
      >
        <h3 className="heading-lg text-balance">{title}</h3>
        <p className="heading-xs max-w-[52ch] text-pretty text-ink-300">{text}</p>
      </li>
    ))}
  </ol>
);
