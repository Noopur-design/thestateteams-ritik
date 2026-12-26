"use client";

import { useSearchParams } from "next/navigation";

/**
 * What is open on a screen, kept in the address, so that it survives a reload and other screens can link to it.
 * With `goesBack`, the back button of the browser closes it again.
 */
export function useParam(name: string, goesBack = false) {
  const value = useSearchParams().get(name) ?? "";
  const set = (next: string) => {
    const url = new URL(location.href);
    if (next) url.searchParams.set(name, next);
    else url.searchParams.delete(name);
    window.history[goesBack ? "pushState" : "replaceState"](null, "", url);
    if (goesBack) window.scrollTo({ top: 0, behavior: "instant" });
  };
  return [value, set] as const;
}
