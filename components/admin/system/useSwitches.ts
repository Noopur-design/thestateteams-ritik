"use client";

import { useMemo } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { isSame } from "@/lib/admin/site-state";
import { withChanges } from "@/lib/cms/defaults";
import type { Switches } from "@/lib/cms/types";
import { useCanChange } from "./useCanChange";

/** The switches work at once, without waiting for "Publish changes". Words wait in the draft until they are finished. */
export function useSwitches() {
  const { site, workspace, change, publish, toast } = useAdmin();
  const canChange = useCanChange();
  const draft = site.switches;
  const live = useMemo(() => withChanges(workspace.live).switches, [workspace.live]);

  /** `kept`: what the draft gets instead, so that words that are still being written are not lost */
  const switchNow = async (patch: Partial<Switches>, note: string, message: string, kept = patch) => {
    if (!canChange()) return;
    // The same words as the entry of publish(), so that the history shows one line and not three
    const entry = `Published: ${note}`;
    const next = { ...live, ...patch };
    const rest = { ...draft, ...kept };
    change("switches", next, entry);
    const isDone = publish(note, ["switches"]);
    if (!isSame(rest, next)) change("switches", rest, entry);
    if (await isDone) toast(message);
  };
  const write = (patch: Partial<Switches>, note: string) => change("switches", (now) => ({ ...now, ...patch }), note);
  return { draft, live, switchNow, write };
}
