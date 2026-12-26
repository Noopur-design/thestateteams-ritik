"use client";

import { ImageUp, Replace, SquarePlay, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, BtnLink, day, newId, Select, Sheet, Tag } from "@/components/admin/ui";
import type { MediaItem } from "@/lib/cms/types";
import { DeleteSheet } from "./DeleteSheet";
import { DetailFields } from "./fields";
import { Note } from "./FileCard";
import { advice, count, isVideo, kindNames, length, shapeName, useRound, weight } from "./media";
import { Player } from "./Player";
import { ThumbnailSheet } from "./ThumbnailSheet";
import { UploadSheet } from "./UploadSheet";
import { useLibrary } from "./useLibrary";
import { UsesList } from "./UsesList";

/** One entry of the library: the video itself, its details, and every place that shows it */
export const MediaSheet = ({ item, onClose }: { item: MediaItem | undefined; onClose: () => void }) => {
  const round = useRound(!!item);
  // The last one stays while the window closes
  const [last, setLast] = useState(item);
  if (item && item !== last) setLast(item);
  return last ? <MediaWindow key={round} item={last} isOpen={!!item} onClose={onClose} /> : null;
};

function MediaWindow({ item, isOpen, onClose }: { item: MediaItem; isOpen: boolean; onClose: () => void }) {
  const { confirm, toast } = useAdmin();
  const { usesOf, update, remove, canEdit } = useLibrary();
  const [dialog, setDialog] = useState<"" | "thumbnail" | "replace" | "delete">("");
  // The title as it was, so that typing a new one is one entry in the history
  const [name] = useState(item.title);
  const [title, setTitle] = useState(item.title);
  const uses = usesOf(item.id);
  const what = item.kind === "image" ? "picture" : "video";
  const close = () => setDialog("");

  const askToDelete = async () => {
    if (uses.length) return setDialog("delete");
    const yes = await confirm({
      title: `Delete "${item.title}"?`,
      text: "No page uses it. It cannot be brought back after that.",
      action: "Delete",
      isDangerous: true,
    });
    if (!yes) return;
    onClose();
    remove([item.id], null, `Deleted "${item.title}"`);
    toast(`"${item.title}" is deleted.`);
  };

  const facts = [
    ["Kind", kindNames[item.kind]],
    ["Shape", `${shapeName(item)}, ${item.width} × ${item.height}`],
    ["Length", length(item.duration)],
    ["Size", weight(item.size)],
    ["Sound", item.hasSound === undefined ? "" : item.hasSound ? "Yes" : "No"],
    ["Added", item.origin === "site" ? "Came with the site" : day(item.addedAt)],
  ].filter(([, value]) => value);

  return (
    <>
      <Sheet
        title={item.title}
        isOpen={isOpen}
        onClose={onClose}
        size="lg"
        footer={
          canEdit && (
            <>
              <Btn tone="warn" icon={Trash2} className="mr-auto" onClick={() => void askToDelete()}>
                Delete
              </Btn>
              <Btn tone="main" onClick={onClose}>
                Done
              </Btn>
            </>
          )
        }
      >
        <div className="grid gap-6 md:grid-cols-[20rem_minmax(0,1fr)] md:gap-8">
          <div className="grid content-start gap-4">
            <Player key={item.src} item={item} maxHeight="26rem" />
            {canEdit && (
              <div className="flex flex-wrap justify-center gap-2">
                {isVideo(item) && (
                  <Btn size="sm" icon={ImageUp} onClick={() => setDialog("thumbnail")}>
                    Change thumbnail
                  </Btn>
                )}
                <Btn size="sm" icon={Replace} onClick={() => setDialog("replace")}>
                  {item.kind === "youtube" ? "Replace the link" : "Replace the file"}
                </Btn>
              </div>
            )}
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 rounded-[16px] bg-neutral-300 p-4 text-[0.875rem] leading-snug">
              {facts.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-ink-300">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            {advice(item).map((text) => (
              <Note key={text}>{text}</Note>
            ))}
          </div>
          <div className="grid content-start gap-5">
            <fieldset disabled={!canEdit} className="grid min-w-0 gap-5">
              <DetailFields
                value={{ title, alt: item.alt ?? "", tags: item.tags }}
                onChange={(next) => {
                  if (next.title !== undefined) setTitle(next.title);
                  // An empty title stays in the field, but not in the library
                  if (next.title === undefined || next.title.trim()) update(item.id, next, `Changed the details of "${name}"`);
                }}
              />
            </fieldset>
            {isVideo(item) && <InPortfolio item={item} />}
            <section>
              <h3 className="mb-2 flex items-center gap-2 text-[1rem] leading-tight font-semibold">
                Where it shows <Tag tone={uses.length ? "good" : "plain"}>{uses.length ? count(uses.length, "place") : "Not used"}</Tag>
              </h3>
              {uses.length ? (
                <UsesList uses={uses} onFollow={onClose} />
              ) : (
                <p className="text-[0.875rem] leading-snug text-pretty text-ink-300">No page shows this {what} at the moment.</p>
              )}
              {isVideo(item) && canEdit && (
                <BtnLink href={`/admin/videos?put=${item.id}`} size="sm" tone="main" icon={SquarePlay} className="mt-3">
                  Put it in a place
                </BtnLink>
              )}
            </section>
          </div>
        </div>
      </Sheet>
      <ThumbnailSheet item={item} isOpen={dialog === "thumbnail"} onClose={close} />
      <UploadSheet replaces={item} isOpen={dialog === "replace"} onClose={close} />
      <DeleteSheet items={[item]} isOpen={dialog === "delete"} onClose={close} onDeleted={onClose} />
    </>
  );
}

/** Puts the video into a category of the portfolio, if it is in none */
function InPortfolio({ item }: { item: MediaItem }) {
  const { change, site } = useAdmin();
  const { canEdit } = useLibrary();
  const [category, setCategory] = useState(site.categories[0]?.id ?? "");
  if (!canEdit || !category || site.portfolio.some(({ mediaId }) => mediaId === item.id)) return null;
  return (
    <div className="flex flex-wrap items-end gap-2 rounded-[16px] bg-accent-soft p-4 [&_select]:bg-white">
      <Select
        label="Show it in the portfolio"
        className="grow basis-48"
        value={category}
        onChange={setCategory}
        options={site.categories.map(({ id, name }) => ({ value: id, label: name }))}
      />
      <Btn
        tone="main"
        onClick={() => change("portfolio", (now) => [{ id: newId(), mediaId: item.id, category }, ...now], `Added "${item.title}" to the portfolio`)}
      >
        Add
      </Btn>
    </div>
  );
}
