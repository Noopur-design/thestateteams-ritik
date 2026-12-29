import clsx from "clsx";
import type { CSSProperties, ReactNode } from "react";

type SkeletonProps = {
  className?: string;
  style?: CSSProperties;
  /** For dark surfaces */
  isDark?: boolean;
  /** Words that nobody sees. They give the shape their width. */
  children?: ReactNode;
};

/** A grey shape in the place of something that is still loading. The class gives it its size and corners. */
export const Skeleton = ({ className, style, isDark, children }: SkeletonProps) => (
  <span aria-hidden="true" className={clsx("c-skeleton", isDark && "is-dark", className)} style={style}>
    {children && <span className="invisible">{children}</span>}
  </span>
);

/** Lines of text that are still loading. The widths are those of the lines, e.g. "80%" or "9em". */
export const SkeletonLines = ({ widths, className, isDark }: { widths: string[]; className?: string; isDark?: boolean }) => (
  <span aria-hidden="true" className={clsx("block", className)}>
    {widths.map((width, i) => (
      <Skeleton key={i} isDark={isDark} className="my-[0.3em] h-[0.8em] max-w-full rounded-[0.2em]" style={{ width }} />
    ))}
  </span>
);
