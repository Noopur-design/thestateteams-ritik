import clsx from "clsx";
import type { ReactNode } from "react";
import type { CaptionColor } from "./caption-colors";
import { withCaption } from "./withCaption";

type Props = {
  /** One word can be marked with *stars* */
  children: string;
  color?: CaptionColor;
  /** A button or control on the right */
  action?: ReactNode;
  className?: string;
};

/** The title of a section, with room for one control on the right */
export const SectionTitle = ({ children, color, action, className }: Props) => (
  <header className={clsx("mb-fluid-lg flex flex-wrap items-end justify-between gap-x-fluid-lg gap-y-fluid-sm", className)}>
    <h2 className="heading-title max-w-[17ch] text-balance">{withCaption(children, color)}</h2>
    {action}
  </header>
);
