/** Same values as the breakpoints in styles/theme.css */
export const breakpoints = { "2xs": 340, xs: 500, sm: 700, md: 1000, lg: 1200, xl: 1400 } as const;

export type Breakpoint = keyof typeof breakpoints;

export const isBelow = (name: Breakpoint) => window.matchMedia(`(width < ${breakpoints[name]}px)`).matches;
