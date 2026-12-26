"use client";

import { Plus, Rows3, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Empty, IconBtn, MoveButtons, moved, TextInput } from "@/components/admin/ui";
import type { PageId } from "@/lib/cms/texts";
import type { ClipRow } from "@/lib/cms/types";
import { count } from "./media";
import { CardThumb } from "./Thumb";
import { VideoPicker } from "./VideoPicker";

const nothing: ClipRow = { title: "", mediaIds: [] };
const FIRST_TITLE = "More *clips*.";

/** The extra row of clips of a page. It is not on the page until it has a video. */
export function RowPanel({ page, pageName, put, onLook }: { page: PageId; pageName: string; put?: string; onLook: () => void }) {
  const { site, me, change, confirm, toast } = useAdmin();
  const row = site.rows[page] ?? nothing;
  const [isAdding, setAdding] = useState(false);
  const canEdit = me.role !== "viewer";
  const videos = row.mediaIds.map((id) => ({ id, item: site.media.find((entry) => entry.id === id) }));

  const update = (next: (now: ClipRow) => ClipRow, note = `Changed the extra row of clips on ${pageName}`) =>
    change("rows", (now) => ({ ...now, [page]: next(now[page] ?? nothing) }), note);
  const add = (ids: string[]) => {
    if (!ids.length) return;
    // A new row starts with a title, which can be changed or left out
    update(
      (now) => ({ title: now.mediaIds.length ? now.title : now.title || FIRST_TITLE, mediaIds: [...new Set([...now.mediaIds, ...ids])] }),
      `Added ${count(ids.length, "video")} to the extra row on ${pageName}`,
    );
    onLook();
    toast(`${ids.length === 1 ? "The video is" : `${ids.length} videos are`} in the row. Publish to show it on the site.`);
  };
  const remove = async (id: string, title: string) => {
    const yes = await confirm({ title: `Take "${title}" out of the row?`, text: "The video stays in your uploads.", action: "Take it out", isDangerous: true });
    if (yes) update((now) => ({ ...now, mediaIds: now.mediaIds.filter((entry) => entry !== id) }));
  };
  const isIn = !!put && row.mediaIds.includes(put);
  const button = canEdit && (
    <Btn icon={Plus} tone={put && !isIn ? "main" : "plain"} disabled={isIn} className="justify-self-start" onClick={() => (put ? add([put]) : setAdding(true))}>
      {isIn ? "It is in this row" : put ? "Put it in this row" : "Add videos"}
    </Btn>
  );

  return (
    <div className="grid gap-4">
      {videos.length ? (
        <>
          <TextInput
            label="Title above the row"
            hint="You can leave it empty. A word between two *stars* gets a green background."
            value={row.title}
            disabled={!canEdit}
            onChange={(title) => update((now) => ({ ...now, title }))}
            onBlur={onLook}
          />
          <ol className="grid list-none gap-2 p-0">
            {videos.map(({ id, item }, i) => {
              const title = item?.title ?? "Video that is not in your uploads any more";
              return (
                <li key={id} className="flex items-center gap-3.5 rounded-[16px] p-3 ring-1 ring-ink-500/12 ring-inset">
                  <CardThumb item={item} className="w-10" />
                  <p className="min-w-0 grow text-[0.9375rem] leading-snug font-medium text-pretty">{title}</p>
                  {canEdit && (
                    <div className="flex items-center gap-1.5">
                      <MoveButtons
                        index={i}
                        count={videos.length}
                        name={title}
                        onMove={(to) => update((now) => ({ ...now, mediaIds: moved(now.mediaIds, i, to) }))}
                      />
                      <IconBtn icon={Trash2} label={`Take ${title} out`} onClick={() => void remove(id, title)} />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          {button}
        </>
      ) : (
        <Empty
          icon={Rows3}
          title="No videos here yet"
          text="Add some, and the page gets a row of clips with a title of your choice. Four fill it on a computer."
          action={button}
        />
      )}
      <VideoPicker isMultiple title={`Add videos to ${pageName}`} isOpen={isAdding} onClose={() => setAdding(false)} taken={row.mediaIds} onPick={add} />
    </div>
  );
}
