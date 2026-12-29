"use client";

import { Layers, Undo2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { ListSkeleton } from "@/components/admin/skeletons";
import { Btn, Empty, moment, Panel, Tag } from "@/components/admin/ui";
import { withChanges } from "@/lib/cms/defaults";
import type { MediaItem, SiteDoc } from "@/lib/cms/types";
import { isLocal, listFiles } from "@/lib/cms/workspace";
import { ChangeList } from "./ChangeList";
import { changesBetween } from "./parts";
import { useCanChange } from "./useCanChange";

/** The library as it was, and everything that was uploaded since. A video whose file was deleted cannot come back. */
async function mergeMedia(old: MediaItem[], now: MediaItem[]) {
  const files = new Set(old.some(({ src, poster }) => isLocal(src) || isLocal(poster)) ? await listFiles() : []);
  const isThere = (address: string | undefined) => !isLocal(address) || files.has(address);
  const usable = old.filter(({ src }) => isThere(src)).map((item) => (isThere(item.poster) ? item : { ...item, poster: undefined }));
  return [...now.map((item) => usable.find(({ id }) => id === item.id) ?? item), ...usable.filter(({ id }) => !now.some((item) => item.id === id))];
}

/** Every state of the site that was published, with what was new in it */
export function VersionsTab() {
  const { isLive, site, versions, unpublished, loadVersions, replaceDraft, confirm, toast } = useAdmin();
  const canChange = useCanChange();
  const list = useMemo(
    () => versions.map((version, i) => ({ ...version, changed: changesBetween(versions[i + 1]?.changes ?? {}, version.changes) })),
    [versions],
  );

  const [state, setState] = useState<"loading" | "ready" | "failed">(isLive ? "loading" : "ready");
  useEffect(() => {
    if (!isLive) return;
    loadVersions().then(
      () => setState("ready"),
      () => setState("failed"),
    );
    // Once is enough: what is published after that is added to the list
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const putBack = async (changes: Partial<SiteDoc>, name: string) => {
    if (!canChange()) return;
    const yes = await confirm({
      title: "Put this version into the draft?",
      text: `${unpublished.length ? "It replaces the changes that are not published yet. " : ""}The website stays as it is until you publish. What you uploaded since then stays in Uploads, and all switches stay as they are.`,
      action: "Put it back",
      isDangerous: unpublished.length > 0,
    });
    if (!yes) return;
    const media = await mergeMedia(withChanges(changes).media, site.media);
    // What was added to the site since then is not in an old version, and the server only takes what is complete
    const whole = withChanges(changes);
    const complete = Object.fromEntries(Object.keys(changes).map((key) => [key, whole[key as keyof SiteDoc]])) as Partial<SiteDoc>;
    replaceDraft({ ...complete, media, switches: site.switches, isSearchable: site.isSearchable }, `Put ${name} back into the draft`);
    toast("The older version is in your draft. Look at it, then publish it.");
  };

  return (
    <Panel title="Published versions" text="The last 30 are kept. An older one goes into your draft first, so you can check it before visitors see it.">
      {state === "loading" ? (
        <ListSkeleton rows={4} />
      ) : state === "failed" ? (
        <p role="status" className="text-[0.9375rem] text-ink-300">
          The versions could not be loaded. Please open this page again.
        </p>
      ) : list.length ? (
        <ol className="grid list-none divide-y divide-ink-500/10 p-0">
          {list.map(({ id, at, by, note, changes, changed }, i) => (
            <li key={id} className="grid gap-3 py-5 first:pt-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6">
              <div className="min-w-0">
                <h3 className="flex flex-wrap items-center gap-2 text-[1rem] leading-snug font-semibold">
                  {moment(at)}
                  {i === 0 && <Tag tone="good">On the website now</Tag>}
                </h3>
                <p className="mt-0.5 text-[0.875rem] leading-snug text-ink-300">{note ? `${note}, by ${by}` : `Published by ${by}`}</p>
                <div className="mt-3">
                  {i === list.length - 1 && <p className="mb-1 text-[0.8125rem] text-ink-300">Compared with the website as it was made:</p>}
                  {changed.length ? <ChangeList changes={changed} /> : <p className="text-[0.9375rem] text-ink-300">Nothing is different.</p>}
                </div>
              </div>
              {/* Switches are not put back, so a version with nothing else in it is the same as the one before */}
              {i > 0 && (i === list.length - 1 || changed.some(({ key }) => key !== "switches" && key !== "isSearchable")) && (
                <Btn icon={Undo2} className="self-start justify-self-start" onClick={() => void putBack(changes, `the version of ${moment(at)}`)}>
                  Put back into the draft
                </Btn>
              )}
            </li>
          ))}
          <li className="grid gap-3 pt-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6">
            <div className="min-w-0">
              <h3 className="text-[1rem] leading-snug font-semibold">The website as it was made</h3>
              <p className="mt-0.5 text-[0.875rem] leading-snug text-ink-300">All texts, prices and videos from the beginning.</p>
            </div>
            <Btn icon={Undo2} className="self-start justify-self-start" onClick={() => void putBack({}, "the first version")}>
              Put back into the draft
            </Btn>
          </li>
        </ol>
      ) : (
        <Empty icon={Layers} title="Nothing published yet" text="Each time you press “Publish changes”, the website from that moment is kept here." />
      )}
    </Panel>
  );
}
