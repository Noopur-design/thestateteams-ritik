"use client";

import clsx from "clsx";
import { ArrowUpToLine, Eye, EyeOff, Film, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Empty, IconBtn, MoveButtons, moved, SearchInput, Tabs, Tag } from "@/components/admin/ui";
import type { PortfolioItem } from "@/lib/cms/types";
import { length, matches } from "./media";
import { MediaSheet } from "./MediaSheet";
import { CardThumb } from "./Thumb";

type Props = {
  /** The chosen category, or empty for all */
  category: string;
  onCategory: (id: string) => void;
  /** Opens the upload window. Without it, nothing can be added. */
  onAdd?: () => void;
};

/** The entries of the portfolio, of one category or of all */
export function PortfolioEntries({ category, onCategory, onAdd }: Props) {
  const { site, me, change, confirm, toast } = useAdmin();
  const { portfolio, categories, media } = site;
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState("");
  const canEdit = me.role !== "viewer";
  const videoOf = ({ mediaId }: PortfolioItem) => media.find(({ id }) => id === mediaId);
  const categoryName = (id: string) => categories.find((entry) => entry.id === id)?.name ?? "No category";

  const inCategory = portfolio.filter((item) => !category || item.category === category);
  const shown = inCategory.filter((item) => {
    const video = videoOf(item);
    return !query.trim() || (video && matches(video, query));
  });

  /** Moves an entry among those that are in sight. The others keep their spots. */
  const move = (from: number, to: number) => {
    const next = moved(shown, from, to);
    const ids = new Set(shown.map(({ id }) => id));
    change(
      "portfolio",
      (now) => {
        const queue = [...next];
        return now.map((item) => (ids.has(item.id) ? queue.shift()! : item));
      },
      "Changed the order of the portfolio",
    );
  };
  const update = (id: string, next: Partial<PortfolioItem>, note: string) =>
    change("portfolio", (now) => now.map((item) => (item.id === id ? { ...item, ...next } : item)), note);
  const remove = async (id: string, title: string) => {
    const yes = await confirm({
      title: `Take "${title}" out of the portfolio?`,
      text: "The video stays in your uploads, and in every other place that shows it.",
      action: "Take it out",
      isDangerous: true,
    });
    if (!yes) return;
    change("portfolio", (now) => now.filter((item) => item.id !== id), `Took "${title}" out of the portfolio`);
    toast(`"${title}" is not in the portfolio any more.`);
  };

  return (
    <div className="grid gap-4">
      <SearchInput label="Search the portfolio" value={query} onChange={setQuery} />
      <Tabs
        label="Category"
        value={category}
        onChange={onCategory}
        items={[
          { value: "", label: "All", count: portfolio.length },
          ...categories.map(({ id, name }) => ({ value: id, label: name, count: portfolio.filter((item) => item.category === id).length })),
        ]}
      />
      {shown.length ? (
        <ol className="grid list-none gap-2 p-0">
          {shown.map((item, i) => {
            const video = videoOf(item);
            const title = video?.title ?? "Video that is not in your uploads any more";
            return (
              <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[16px] p-3 ring-1 ring-ink-500/12 ring-inset">
                <button
                  type="button"
                  aria-label={`Open ${title}`}
                  disabled={!video}
                  onClick={() => setOpenId(item.mediaId)}
                  className="flex min-w-0 grow basis-52 cursor-pointer items-center gap-3.5 text-left disabled:cursor-default"
                >
                  <CardThumb item={video} className={clsx("w-14", item.isHidden && "opacity-40")} />
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    <span className="block text-[0.9375rem] leading-snug font-semibold text-pretty">{title}</span>
                    <span className="mt-0.5 block text-[0.8125rem] leading-snug text-ink-300">
                      {[video?.kind === "youtube" ? "YouTube" : length(video?.duration), video?.hasSound === false && "without sound"]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                    {item.isHidden && (
                      <span className="mt-1.5 block">
                        <Tag tone="warn">Hidden</Tag>
                      </span>
                    )}
                  </span>
                </button>
                {canEdit ? (
                  <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5">
                    <select
                      aria-label={`Category of ${title}`}
                      value={item.category}
                      onChange={({ target: { value: category } }) => {
                        if (portfolio.some((other) => other.id !== item.id && other.mediaId === item.mediaId && other.category === category))
                          return toast(`${categoryName(category)} already has this video.`, "bad");
                        update(item.id, { category }, `Moved "${title}" to ${categoryName(category)} in the portfolio`);
                      }}
                      className="min-h-10 max-w-44 appearance-auto rounded-full bg-neutral-300 px-3.5 text-[0.9375rem] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ink-500"
                    >
                      {categories.map(({ id, name }) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))}
                    </select>
                    <IconBtn icon={ArrowUpToLine} label={`Move ${title} to the top`} disabled={i === 0} onClick={() => move(i, 0)} />
                    <MoveButtons index={i} count={shown.length} name={title} onMove={(to) => move(i, to)} />
                    <IconBtn
                      icon={item.isHidden ? Eye : EyeOff}
                      label={item.isHidden ? `Show ${title}` : `Hide ${title}`}
                      onClick={() => update(item.id, { isHidden: !item.isHidden }, `${item.isHidden ? "Showed" : "Hid"} "${title}" in the portfolio`)}
                    />
                    <IconBtn icon={Trash2} label={`Take ${title} out of the portfolio`} onClick={() => void remove(item.id, title)} />
                  </div>
                ) : (
                  <Tag>{categoryName(item.category)}</Tag>
                )}
              </li>
            );
          })}
        </ol>
      ) : inCategory.length ? (
        <Empty
          icon={Search}
          title="No video fits this search"
          action={
            <Btn tone="outline" onClick={() => setQuery("")}>
              Clear the search
            </Btn>
          }
        />
      ) : (
        <Empty
          icon={Film}
          title={category ? `${categoryName(category)} is empty` : "The portfolio is empty"}
          text={
            category ? "Visitors see the button for this category once it has a video." : "Add your best clips. Visitors look here before they write to you."
          }
          action={
            onAdd && (
              <Btn tone="main" onClick={onAdd}>
                Upload videos
              </Btn>
            )
          }
        />
      )}
      <MediaSheet item={media.find(({ id }) => id === openId)} onClose={() => setOpenId("")} />
    </div>
  );
}
