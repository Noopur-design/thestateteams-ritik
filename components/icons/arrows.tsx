import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export const ArrowRightIcon = (props: IconProps) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <g transform="translate(12 12) scale(0.95) translate(-12 -12)">
      <path d="M2.4 12h19.2" vectorEffect="non-scaling-stroke" />
      <path d="M14.4 4.8 21.6 12l-7.2 7.2" vectorEffect="non-scaling-stroke" />
    </g>
  </svg>
);

export const ArrowLeftIcon = (props: IconProps) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <g transform="translate(12 12) scale(0.95) translate(-12 -12)">
      <path d="M21.6 12H2.4" vectorEffect="non-scaling-stroke" />
      <path d="M9.6 4.8 2.4 12l7.2 7.2" vectorEffect="non-scaling-stroke" />
    </g>
  </svg>
);

export const ChevronLeftIcon = (props: IconProps) => (
  <svg width="9" height="14" viewBox="0 0 9 14" fill="none" {...props}>
    <path d="M7 2L2 7L7 12" strokeWidth="2" strokeLinecap="round" stroke="var(--color-ink-500)" />
  </svg>
);

export const ChevronRightIcon = (props: IconProps) => (
  <svg width="9" height="14" viewBox="0 0 9 14" fill="none" {...props}>
    <path d="M2 2L7 7L2 12" strokeWidth="2" strokeLinecap="round" stroke="var(--color-ink-500)" />
  </svg>
);
