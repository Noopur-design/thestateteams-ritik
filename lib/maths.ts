export const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value));

/** Moves a value from one range to another */
export const mapRange = (inMin: number, inMax: number, outMin: number, outMax: number, value: number) =>
  ((value - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin;

/** How far a value is between two points, from 0 to 1 */
export const progressBetween = (from: number, to: number, value: number) => clamp(0, 1, (value - from) / (to - from));

export const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** Resolves before the next paint, or after 100ms in background tabs, where browsers hardly paint */
export const nextFrame = () =>
  new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, 100);
    requestAnimationFrame(() => {
      window.clearTimeout(timer);
      resolve();
    });
  });
