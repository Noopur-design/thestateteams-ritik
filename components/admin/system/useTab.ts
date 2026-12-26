"use client";

import { useSearchParams } from "next/navigation";

/** The tab that is open. It is kept in the address, so that a link can lead to it. */
export function useTab<T extends string>(tabs: { value: T }[]) {
  const asked = useSearchParams().get("tab");
  const tab = tabs.find(({ value }) => value === asked)?.value ?? tabs[0].value;
  return [tab, (next: T) => window.history.replaceState(null, "", `?tab=${next}`)] as const;
}
