"use client";

import { useEffect, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn } from "@/components/admin/ui";
import { deleteFile, listFiles } from "@/lib/cms/workspace";
import { count, weight } from "./media";

export const StorageLine = () => (useAdmin().isLive ? <OnServer /> : <InBrowser />);

/** What the uploads weigh. Nobody has to clear anything here, the server does that by itself. */
function OnServer() {
  const { site } = useAdmin();
  const total = site.media.reduce((sum, { origin, size = 0 }) => sum + (origin === "upload" ? size : 0), 0);
  if (!total) return null;
  return (
    <p className="text-[0.8125rem] leading-snug text-pretty text-ink-300">
      Your uploads take {weight(total)}. Files that you delete are kept for as long as an older version of the site needs them, and for 30 days after that.
    </p>
  );
}

/** How much room this browser has left, and a way to clear files that only older versions still need */
function InBrowser() {
  const { workspace, me, confirm, toast } = useAdmin();
  const [space, setSpace] = useState<{ used: number; free: number } | null>(null);
  const [leftover, setLeftover] = useState<string[]>([]);

  useEffect(() => {
    let isGone = false;
    const look = async () => {
      const { usage = 0, quota = 0 } = (await navigator.storage?.estimate?.()) ?? {};
      const needed = JSON.stringify({ ...workspace, versions: [] });
      const files = (await listFiles()).filter((address) => !needed.includes(address));
      if (isGone) return;
      setSpace(quota ? { used: usage, free: Math.max(0, quota - usage) } : null);
      setLeftover(files);
    };
    // After an upload, the browser needs a moment to count it
    const timer = window.setTimeout(() => void look().catch(() => undefined), 600);
    return () => {
      isGone = true;
      window.clearTimeout(timer);
    };
  }, [workspace]);

  const clear = async () => {
    const yes = await confirm({
      title: "Remove files that are not in use?",
      text: `${count(leftover.length, "file")} of deleted videos and old thumbnails are kept for older versions of the site. If you go back to such a version, those videos will be missing.`,
      action: "Remove them",
      isDangerous: true,
    });
    if (!yes) return;
    await Promise.all(leftover.map(deleteFile));
    setLeftover([]);
    toast("The files are removed.");
  };

  if (!space) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.8125rem] leading-snug text-ink-300">
      <p>
        This browser has {weight(space.free)} free for uploads, {weight(space.used) || "nothing"} used.
      </p>
      {leftover.length > 0 && me.role !== "viewer" && (
        <Btn size="sm" tone="outline" onClick={() => void clear()}>
          Remove {count(leftover.length, "file")} not in use
        </Btn>
      )}
    </div>
  );
}
