import clsx from "clsx";
import type { ReactNode } from "react";

type Feature = {
  title: string;
  text: string;
  /** An image or video that fills its box */
  media: ReactNode;
  /** Shown at the bottom of the card, e.g. a button */
  footer?: ReactNode;
  /** Takes the whole row, with the text next to the media */
  isWide?: boolean;
  isDark?: boolean;
};

type FeatureGridProps = {
  title: string;
  features: Feature[];
  /** Shape of the pictures */
  ratio?: string;
  /** Next to each other on large screens */
  columns?: 2 | 3;
  id?: string;
};

/** Cards in two or three columns, each with a picture or video, a title and a text */
export const FeatureGrid = ({ title, features, ratio = "4 / 3", columns = 2, id }: FeatureGridProps) => (
  <section id={id} className="container-sm my-fluid-xl">
    <div className="surface white py-fluid-2xl max-md:pb-unit-md">
      <h2 className="heading-md mx-auto mb-fluid-xl max-w-[28ch] text-center text-balance text-forest-500">{title}</h2>
      <ul className={clsx("grid list-none grid-cols-1 gap-gutter p-0", columns === 3 ? "md:grid-cols-3" : "sm:grid-cols-2")}>
        {features.map((feature) => (
          <FeatureCard key={feature.title} ratio={ratio} {...feature} />
        ))}
      </ul>
    </div>
  </section>
);

const FeatureCard = ({ title, text, media, footer, isWide, isDark, ratio }: Feature & { ratio: string }) => (
  <li
    className={clsx(
      "flex flex-col gap-fluid-sm overflow-hidden rounded-lg max-md:p-unit-md max-md:pb-fluid-lg md:p-fluid-lg",
      isDark ? "dark bg-forest-500 text-white selection:bg-neutral-300! selection:text-forest-500!" : "bg-neutral-300 text-forest-500",
      isWide && "sm:col-span-2 sm:grid sm:grid-cols-2 sm:items-start sm:pb-unit-md md:gap-[calc(var(--spacing-fluid-lg)*2+var(--spacing-gutter))]",
    )}
  >
    <div className="overflow-hidden rounded-md" style={{ aspectRatio: ratio }}>
      {media}
    </div>
    <div className={clsx("flex flex-1 flex-col gap-fluid-xs", isWide && "md:pt-fluid-sm")}>
      <h3 className="heading-sm font-semibold text-pretty">{title}</h3>
      <p className="text-lg text-pretty text-forest-300 dark:text-white">{text}</p>
      {footer && <div className={clsx("mt-auto pt-fluid-sm", isWide && "md:mt-0")}>{footer}</div>}
    </div>
  </li>
);
