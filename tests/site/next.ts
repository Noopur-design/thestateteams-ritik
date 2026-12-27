import { vi } from "vitest";

/** Next.js keeps its cache only inside of a request. Here every question goes through, and the tests see what is asked to be emptied. */
export const revalidateTag = vi.fn();
export const nextCache = { unstable_cache: (work: unknown) => work, revalidateTag };
