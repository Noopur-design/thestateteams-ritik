"use client";

import clsx from "clsx";
import { Check, CheckCheck, Film, Search, Tag as TagIcon, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Empty, Page, Panel, SearchInput, Select, Sheet, Tabs, Tag } from "@/components/admin/ui";
import type { MediaItem } from "@/lib/cms/types";
import { DeleteSheet } from "./DeleteSheet";
import { TagsInput } from "./fields";
import { count, kindNames, matches, shapeName, useRound, weight } from "./media";
import { MediaSheet } from "./MediaSheet";
import { StorageLine } from "./StorageLine";
import { OwnThumb } from "./Thumb";
import { UploadSheet } from "./UploadSheet";
import { useLibrary } from "./useLibrary";

type Filter = "all" | "file" | "youtube" | "image" | "unused";
type Sort = "newest" | "title" | "size";
const sorts: Record<Sort, (a: MediaItem, b: MediaItem) => number> = {
  newest: (a, b) => b.addedAt.localeCompare(a.addedAt),
  title: (a, b) => a.title.localeCompare(b.title),
  size: (a, b) => (b.size ?? 0) - (a.size ?? 0),
};

/** The library: everything that was uploaded or linked, to find, change and delete */
export function UploadsPage() {
  const { confirm, toast } = useAdmin();
  const { media, usesOf, remove, canEdit } = useLibrary();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("newest");
  const [openId, setOpenId] = useState("");
  const [dialog, setDialog] = useState<"" | "upload" | "delete" | "tags">("");
  const [selected, setSelected] = useState<string[] | null>(null);

  const isIn = (item: MediaItem, name: Filter) => name === "all" || (name === "unused" ? !usesOf(item.id).length : item.kind === name);
  const found = media.filter((item) => matches(item, query));
  const shown = found.filter((item) => isIn(item, filter)).sort(sorts[sort]);
  const tab = (value: Filter, label: string) => ({ value, label, count: found.filter((item) => isIn(item, value)).length });
  const chosen = media.filter(({ id }) => selected?.includes(id));

  const toggle = (id: string) => setSelected((now) => (now?.includes(id) ? now.filter((entry) => entry !== id) : [...(now ?? []), id]));
  const askToDelete = async () => {
    if (chosen.some(({ id }) => usesOf(id).length)) return setDialog("delete");
    const what = count(chosen.length, "file");
    const yes = await confirm({
      title: `Delete ${what}?`,
      text: "No page uses them. They cannot be brought back after that.",
      action: "Delete",
      isDangerous: true,
    });
    if (!yes) return;
    remove(
      chosen.map(({ id }) => id),
      null,
      `Deleted ${what}`,
    );
    toast(`${what} deleted.`);
    setSelected(null);
  };

  return (
    <Page
      title="Uploads"
      text="Upload a video once, then use it anywhere on the site. Pictures can become the thumbnail of a video."
      actions={
        <Btn tone="main" icon={Upload} disabled={!canEdit} onClick={() => setDialog("upload")}>
          Upload
        </Btn>
      }
    >
      <Panel>
        <div className="grid gap-4">
          <div className="flex flex-wrap items-end gap-2">
            <div className="grow basis-64">
              <SearchInput label="Search by title, tag or description" value={query} onChange={setQuery} />
            </div>
            <Select
              label="Sort by"
              className="grow basis-36 sm:grow-0"
              value={sort}
              onChange={setSort}
              options={[
                { value: "newest", label: "Newest first" },
                { value: "title", label: "Title" },
                { value: "size", label: "Largest first" },
              ]}
            />
            {canEdit && (
              <Btn icon={CheckCheck} tone={selected ? "main" : "plain"} aria-pressed={!!selected} onClick={() => setSelected(selected ? null : [])}>
                {selected ? "Stop selecting" : "Select"}
              </Btn>
            )}
          </div>
          <Tabs
            label="Show"
            value={filter}
            onChange={setFilter}
            items={[tab("all", "All"), tab("file", "Uploaded files"), tab("youtube", "YouTube"), tab("image", "Pictures"), tab("unused", "Not used")]}
          />
          <StorageLine />

          {shown.length ? (
            <ul className="grid list-none grid-cols-2 gap-x-3 gap-y-5 p-0 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {shown.map((item) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  uses={usesOf(item.id).length}
                  isSelected={selected?.includes(item.id)}
                  onOpen={() => (selected ? toggle(item.id) : setOpenId(item.id))}
                />
              ))}
            </ul>
          ) : media.length ? (
            <Empty
              icon={Search}
              title={query ? "Nothing fits this search" : filter === "unused" ? "Everything is in use" : "Nothing of this kind yet"}
              text={
                query ? "Try another word, or look under All." : filter === "youtube" ? "Tap Upload and choose YouTube link to add the first one." : undefined
              }
              action={
                <Btn
                  tone="outline"
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                  }}
                >
                  Show all
                </Btn>
              }
            />
          ) : (
            <Empty
              icon={Film}
              title="No videos yet"
              text="Upload a video or paste a YouTube link. After that you can put it anywhere on the site."
              action={
                <Btn tone="main" icon={Upload} disabled={!canEdit} onClick={() => setDialog("upload")}>
                  Upload
                </Btn>
              }
            />
          )}
          {selected && (
            <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-2 rounded-[16px] bg-ink-500 p-2.5 pl-4 text-white shadow-[0_6px_24px_rgba(6,25,26,0.35)]">
              <p className="mr-auto text-[0.9375rem] font-medium" role="status">
                {selected.length ? `${selected.length} selected` : "Tap the ones you want"}
              </p>
              <Btn size="sm" onClick={() => setSelected(selected.length === shown.length ? [] : shown.map(({ id }) => id))}>
                {selected.length === shown.length && shown.length ? "Select none" : "Select all"}
              </Btn>
              <Btn size="sm" icon={TagIcon} disabled={!selected.length} onClick={() => setDialog("tags")}>
                Add tags
              </Btn>
              <Btn size="sm" tone="warn" icon={Trash2} disabled={!selected.length} onClick={() => void askToDelete()}>
                Delete
              </Btn>
            </div>
          )}
        </div>
      </Panel>

      <UploadSheet
        isOpen={dialog === "upload"}
        onClose={() => setDialog("")}
        onAdded={(items) => {
          // The new ones have to be in sight
          setQuery("");
          setFilter("all");
          setSort("newest");
          if (items.length === 1) setOpenId(items[0].id);
        }}
      />
      <MediaSheet item={media.find(({ id }) => id === openId)} onClose={() => setOpenId("")} />
      <DeleteSheet items={chosen} isOpen={dialog === "delete"} onClose={() => setDialog("")} onDeleted={() => setSelected(null)} />
      <AddTagsSheet items={chosen} isOpen={dialog === "tags"} onClose={() => setDialog("")} />
    </Page>
  );
}

const MediaCard = ({
  item,
  uses,
  isSelected,
  onOpen,
}: {
  item: MediaItem;
  uses: number;
  /** Undefined while nothing can be selected */ isSelected?: boolean;
  onOpen: () => void;
}) => (
  <li className="min-w-0">
    <button type="button" aria-pressed={isSelected} onClick={onOpen} className="group block w-full cursor-pointer text-left">
      <span className="relative block">
        <OwnThumb item={item} className={clsx("group-hover:bg-neutral-500", isSelected && "ring-3 ring-accent-deep")} />
        {isSelected !== undefined && (
          <span
            className={clsx(
              "absolute top-3 left-3 flex size-7 items-center justify-center rounded-full ring-2 ring-white",
              isSelected ? "bg-accent-deep text-white" : "bg-ink-500/45 text-transparent",
            )}
          >
            <Check className="size-4" strokeWidth={3} aria-hidden="true" />
          </span>
        )}
      </span>
      <span className="mt-2 line-clamp-2 text-[0.9375rem] leading-snug font-semibold">{item.title}</span>
      <span className="mt-0.5 block text-[0.8125rem] leading-snug text-ink-300">
        {[kindNames[item.kind], shapeName(item), weight(item.size)].filter(Boolean).join(", ")}
      </span>
      {item.tags.length > 0 && <span className="mt-0.5 block truncate text-[0.8125rem] leading-snug text-ink-300">{item.tags.join(", ")}</span>}
      <span className="mt-1.5 block">
        <Tag tone={uses ? "good" : "plain"}>{uses ? `Used in ${count(uses, "place")}` : "Not used"}</Tag>
      </span>
    </button>
  </li>
);

type AddTagsProps = { items: MediaItem[]; isOpen: boolean; onClose: () => void };
function AddTagsSheet(props: AddTagsProps) {
  const round = useRound(props.isOpen);
  return round ? <AddTagsWindow key={round} {...props} /> : null;
}

function AddTagsWindow({ items, isOpen, onClose }: AddTagsProps) {
  const { toast } = useAdmin();
  const { addTags } = useLibrary();
  const [tags, setTags] = useState<string[]>([]);
  return (
    <Sheet
      title={`Add tags to ${count(items.length, "file")}`}
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn
            tone="main"
            disabled={!tags.length}
            onClick={() => {
              addTags(
                items.map(({ id }) => id),
                tags,
                `Added tags to ${count(items.length, "file")}`,
              );
              toast("The tags are added.");
              onClose();
            }}
          >
            Add tags
          </Btn>
        </>
      }
    >
      <TagsInput value={tags} onChange={setTags} />
    </Sheet>
  );
}
