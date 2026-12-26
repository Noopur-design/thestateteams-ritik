"use client";

import clsx from "clsx";
import { Check, Search, Upload } from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Btn, Empty, SearchInput, Select, Sheet, Tag } from "@/components/admin/ui";
import type { MediaItem, VideoRef } from "@/lib/cms/types";
import { count, isVideo, kindNames, length, matches, shapeName, tagsOf, useRound } from "./media";
import { Player } from "./Player";
import { CardThumb } from "./Thumb";
import { UploadSheet } from "./UploadSheet";
import { useLibrary } from "./useLibrary";

type Common = {
  isOpen: boolean;
  onClose: () => void;
  /** What the video is for, e.g. "Video next to the steps" */
  title: string;
  /** Stands above the videos, e.g. a choice of category */
  children?: ReactNode;
  /** Videos that are left out, such as the one that is about to be replaced */
  without?: string[];
  /** Only these */
  only?: string[];
};
type Props = Common &
  (
    | { isMultiple?: false; onPick: (id: VideoRef) => void; current?: VideoRef; canBeEmpty?: boolean }
    | { isMultiple: true; onPick: (ids: string[]) => void; /** Already in the list: marked, and not to be chosen again */ taken?: string[] }
  );

/** A window to choose from the library, with search, a preview and the way to a new upload */
export function VideoPicker(props: Props) {
  const round = useRound(props.isOpen);
  return round ? <PickerWindow key={round} {...props} /> : null;
}

function PickerWindow(props: Props) {
  const { isOpen, onClose, title, children, without = [], only } = props;
  const { media, usesOf, canEdit } = useLibrary();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const current = props.isMultiple ? null : (props.current ?? null);
  const [chosen, setChosen] = useState<string[]>(current ? [current] : []);
  const [isUploading, setUploading] = useState(false);
  const taken = props.isMultiple ? (props.taken ?? []) : [];
  const fresh = chosen.filter((id) => !taken.includes(id));

  const all = media
    .filter((item) => isVideo(item) && !without.includes(item.id) && (!only || only.includes(item.id)))
    .sort((a, b) => Number(b.id === current) - Number(a.id === current) || b.addedAt.localeCompare(a.addedAt));
  const shown = all.filter((item) => (!tag || item.tags.includes(tag)) && matches(item, query));
  const last = media.find(({ id }) => id === chosen.at(-1));

  const finish = () => {
    onClose();
    if (props.isMultiple) props.onPick(fresh);
    else props.onPick(chosen[0] ?? null);
  };
  const tap = (id: string) => {
    if (!props.isMultiple) return setChosen([id]);
    setChosen((now) => (now.includes(id) ? now.filter((entry) => entry !== id) : [...now, id]));
  };
  const takeUpload = (items: MediaItem[]) => {
    const ids = items.filter(isVideo).map(({ id }) => id);
    if (!ids.length) return;
    if (props.isMultiple) return setChosen((now) => [...now, ...ids]);
    // One new video is meant for this place
    if (ids.length > 1) return setChosen([ids[0]]);
    onClose();
    props.onPick(ids[0]);
  };

  return (
    <>
      <Sheet
        title={title}
        isOpen={isOpen}
        onClose={onClose}
        size="lg"
        footer={
          <>
            {!props.isMultiple && props.canBeEmpty && current && (
              <Btn
                tone="warn"
                className="mr-auto"
                onClick={() => {
                  onClose();
                  props.onPick(null);
                }}
              >
                No video here
              </Btn>
            )}
            <Btn className="max-sm:hidden" onClick={onClose}>
              Cancel
            </Btn>
            <Btn tone="main" disabled={!(props.isMultiple ? fresh : chosen).length || (!props.isMultiple && chosen[0] === current)} onClick={finish}>
              {props.isMultiple ? (fresh.length ? `Add ${count(fresh.length, "video")}` : "Add videos") : "Use this video"}
            </Btn>
          </>
        }
      >
        <div className="grid gap-4">
          {children}
          <div className="flex flex-wrap items-end gap-2">
            <div className="grow basis-56">
              <SearchInput label="Search your videos" value={query} onChange={setQuery} />
            </div>
            <Select
              label="Tag"
              className="w-40 grow sm:grow-0"
              value={tag}
              onChange={setTag}
              options={[{ value: "", label: "All tags" }, ...tagsOf(all).map((entry) => ({ value: entry, label: entry }))]}
            />
            {canEdit && !only && (
              <Btn icon={Upload} tone="accent" onClick={() => setUploading(true)}>
                Upload a new one
              </Btn>
            )}
          </div>
          <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_17rem]">
            {last && (
              <aside
                aria-label="Preview"
                className="sticky top-0 z-10 -mx-1 flex items-center gap-4 rounded-[16px] bg-neutral-300 p-3 shadow-[0_6px_20px_rgba(6,25,26,0.12)] md:order-2 md:mx-0 md:block md:shadow-none"
              >
                <div
                  className="w-(--preview) shrink-0 [--most:10rem] md:w-full md:[--most:24rem]"
                  style={{ "--preview": last.width > last.height ? "8.5rem" : "5.5rem" } as CSSProperties}
                >
                  <Player key={last.id} item={last} maxHeight="var(--most)" isStarted />
                </div>
                <div className="min-w-0 md:mt-3">
                  <p className="text-[0.9375rem] leading-snug font-semibold text-pretty">{last.title}</p>
                  <p className="mt-1 text-[0.8125rem] leading-snug text-ink-300">
                    {[kindNames[last.kind], shapeName(last), length(last.duration), last.hasSound === false && "without sound"].filter(Boolean).join(", ")}
                  </p>
                  <p className="mt-0.5 text-[0.8125rem] leading-snug text-ink-300">
                    {usesOf(last.id).length ? `Used in ${count(usesOf(last.id).length, "place")}` : "Not used yet"}
                  </p>
                </div>
              </aside>
            )}
            {shown.length ? (
              <ul
                className={clsx(
                  "grid list-none grid-cols-3 gap-2.5 p-0 sm:grid-cols-5 md:grid-cols-4 lg:grid-cols-5",
                  !last && "md:col-span-2 md:grid-cols-6 lg:grid-cols-7",
                )}
              >
                {shown.map((item) => {
                  const isTaken = taken.includes(item.id);
                  const isChosen = chosen.includes(item.id);
                  return (
                    <li key={item.id} className="min-w-0">
                      <button
                        type="button"
                        aria-pressed={isChosen}
                        disabled={isTaken}
                        onClick={() => tap(item.id)}
                        className="group w-full cursor-pointer text-left disabled:cursor-default disabled:opacity-50"
                      >
                        <span className="relative block">
                          <CardThumb item={item} className={clsx("w-full ring-offset-2 group-hover:brightness-95", isChosen && "ring-3 ring-accent-deep")} />
                          {isChosen && (
                            <span className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-accent-deep text-white">
                              <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                            </span>
                          )}
                          {(item.id === current || isTaken) && (
                            <span className="absolute bottom-2 left-2">
                              <Tag tone="dark">{isTaken ? "Already there" : "Now"}</Tag>
                            </span>
                          )}
                        </span>
                        <span className="mt-1.5 line-clamp-2 text-[0.8125rem] leading-snug font-medium">{item.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Empty
                icon={Search}
                title={all.length ? "No video fits this search" : "There are no videos yet"}
                text={all.length ? "Try another word, or choose all tags." : "Upload the first one to use it here."}
              />
            )}
          </div>
        </div>
      </Sheet>
      <UploadSheet isOpen={isUploading} onClose={() => setUploading(false)} onlyVideos onAdded={takeUpload} />
    </>
  );
}
