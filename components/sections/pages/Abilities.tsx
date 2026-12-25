import clsx from "clsx";
import type { Section } from "@/lib/page-content";

type Props = Pick<Extract<Section, { type: "abilities" }>, "title" | "items">;

/** Short lines with an icon, three in a row */
export const Abilities = ({ title, items }: Props) => (
  <section className="container-sm my-fluid-xl">
    <div className="surface white py-fluid-2xl max-md:pb-unit-md">
      <h2 className="heading-md mb-fluid-xl text-center text-pretty">{title}</h2>
      <ul className="grid list-none grid-cols-1 gap-gutter p-0 sm:grid-cols-2 md:grid-cols-3">
        {items.map(({ icon: Icon, text, image, isLight }) => (
          <li
            key={text}
            className="flex flex-col justify-between gap-fluid-lg rounded-lg bg-neutral-300 px-fluid-sm pt-fluid-sm pb-fluid-md max-sm:gap-fluid-xl sm:aspect-353/292 2xl:aspect-353/222"
          >
            <div
              className={clsx("flex size-15 items-center justify-center rounded-md bg-cover bg-center", !image && "bg-neutral-500")}
              style={image ? { backgroundImage: `url(/images/${image})` } : undefined}
            >
              <Icon className={clsx("size-[1.4875rem]", isLight ? "text-white" : "text-forest-500")} strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="text-lg text-pretty">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
