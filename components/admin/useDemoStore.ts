import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { firstWorkspace } from "@/lib/admin/first-workspace";
import { apply, type Operation } from "@/lib/admin/site-state";
import type { Workspace } from "@/lib/admin/types";
import { clearWorkspace, isDemoOn, onWorkspaceChange, readWorkspace, rescueWorkspace, setDemoOn, writeWorkspace } from "@/lib/cms/workspace";

type Toast = (text: string, tone?: "good" | "bad") => void;

/** The panel without a database: everything stays in this browser */
export function useDemoStore(name: string, toast: Toast) {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [isUnreadable, setUnreadable] = useState(false);
  const isUnsaved = useRef(false);
  const isSaving = useRef(false);
  const latest = useRef<Workspace | null>(null);

  useEffect(() => {
    let isGone = false;
    const read = async () => {
      let found: Workspace | undefined;
      try {
        // The first try sometimes fails while another tab is closing
        found = await readWorkspace().catch(() => new Promise((next) => window.setTimeout(next, 500)).then(readWorkspace));
      } catch {
        // The work may still be there, so nothing is written over it
        if (!isGone && !latest.current) setUnreadable(true);
        return;
      }
      if (isGone || isUnsaved.current) return;
      const next = found ?? firstWorkspace();
      latest.current = next;
      setWorkspace(next);
      if (!found) await writeWorkspace(next).catch(() => toast("This browser does not let us save anything. Private windows often do that.", "bad"));
    };
    setDemoOn(true);
    void read();
    // The panel may be open in two tabs
    const stop = onWorkspaceChange(() => void read());
    // Somebody may have chosen "show the public site" in another tab. Whoever comes back to the panel wants to see their changes again.
    const comeBack = () => !isDemoOn() && setDemoOn(true);
    window.addEventListener("focus", comeBack);
    return () => {
      isGone = true;
      stop();
      window.removeEventListener("focus", comeBack);
    };
  }, [toast]);

  /** Saves the latest state, one write at a time */
  const save = useCallback(async () => {
    if (isSaving.current) return;
    isSaving.current = true;
    while (isUnsaved.current && latest.current) {
      const state = latest.current;
      try {
        await writeWorkspace(state);
      } catch {
        toast("That could not be saved. The storage of this browser may be full.", "bad");
        break;
      }
      if (latest.current === state) isUnsaved.current = false;
    }
    isSaving.current = false;
  }, [toast]);
  useEffect(() => {
    const rescue = () => {
      if (isUnsaved.current && latest.current) rescueWorkspace(latest.current);
    };
    window.addEventListener("pagehide", rescue);
    return () => window.removeEventListener("pagehide", rescue);
  }, []);

  const replace = useCallback(
    (next: Workspace) => {
      if (!isDemoOn()) setDemoOn(true);
      latest.current = next;
      isUnsaved.current = true;
      setWorkspace(next);
      void save();
    },
    [save],
  );
  const actions = useMemo(
    () => ({
      latest: () => latest.current,
      run: async (operations: Operation[]) => {
        if (latest.current && operations.length) replace(operations.reduce<Workspace>((now, operation) => apply(now, operation, name), latest.current));
        return true;
      },
      replace,
      reset: async () => {
        isUnsaved.current = false;
        await clearWorkspace();
        // Loads the page again, so that nothing from before stays in the memory
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        location.assign("/admin");
      },
    }),
    [name, replace],
  );
  return { workspace, isUnreadable, ...actions };
}
