"use client";

import { FolderOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Empty, IconBtn, MoveButtons, moved, Select, Sheet, TextInput } from "@/components/admin/ui";
import type { Category } from "@/lib/cms/types";
import { count, useRound } from "./media";

/** Part of the address of the category. It stays when the name changes, so that links that were sent to clients still work. */
const newCategoryId = (name: string, taken: string[]) => {
  const start =
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "category";
  let id = start;
  for (let i = 2; taken.includes(id); i++) id = `${start}-${i}`;
  return id;
};

/** The categories of the portfolio */
export function CategoriesPanel({ onShow }: { onShow: (id: string) => void }) {
  const { site, me, change, confirm, toast } = useAdmin();
  const { categories, portfolio } = site;
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [emptying, setEmptying] = useState<Category | null>(null);
  const canEdit = me.role !== "viewer";
  const sizeOf = (id: string) => portfolio.filter(({ category }) => category === id).length;

  const remove = async (category: Category) => {
    if (sizeOf(category.id)) return setEmptying(category);
    const yes = await confirm({
      title: `Delete the category ${category.name}?`,
      text: "It has no videos. Links that open the portfolio with this category will show all videos instead.",
      action: "Delete",
      isDangerous: true,
    });
    if (!yes) return;
    change("categories", (now) => now.filter(({ id }) => id !== category.id), `Deleted the category ${category.name}`);
    toast(`The category ${category.name} is deleted.`);
  };

  const button = canEdit && (
    <Btn icon={Plus} tone="main" className="justify-self-start" onClick={() => setEditing("new")}>
      Add a category
    </Btn>
  );
  return (
    <div className="grid gap-4">
      <p className="max-w-[68ch] text-[0.9375rem] leading-normal text-pretty text-ink-300">
        These are the buttons above the portfolio, in this order. A category appears there once it has a video that is not hidden.
      </p>
      {categories.length ? (
        <>
          <ol className="grid list-none gap-2 p-0">
            {categories.map((category, i) => (
              <li key={category.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[16px] p-3 pl-4 ring-1 ring-ink-500/12 ring-inset">
                <div className="min-w-0 grow basis-52">
                  <p className="text-[0.9375rem] leading-snug font-semibold">{category.name}</p>
                  <p className="mt-0.5 text-[0.8125rem] leading-snug text-pretty text-ink-300">
                    {sizeOf(category.id) ? count(sizeOf(category.id), "video") : "No videos, so visitors do not see it"}
                  </p>
                </div>
                <div className="ml-auto flex flex-wrap items-center gap-1.5">
                  <Btn size="sm" className="min-h-10" onClick={() => onShow(category.id)}>
                    See videos
                  </Btn>
                  {canEdit && (
                    <>
                      <IconBtn icon={Pencil} label={`Change ${category.name}`} onClick={() => setEditing(category)} />
                      <MoveButtons
                        index={i}
                        count={categories.length}
                        name={category.name}
                        onMove={(to) => change("categories", (now) => moved(now, i, to), "Changed the order of the categories")}
                      />
                      <IconBtn icon={Trash2} label={`Delete ${category.name}`} onClick={() => void remove(category)} />
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
          {button}
        </>
      ) : (
        <Empty icon={FolderOpen} title="No categories yet" text="Every video of the portfolio stands in one. Podcasts could be the first." action={button} />
      )}
      <CategorySheet category={editing} onClose={() => setEditing(null)} />
      <EmptySheet category={emptying} onClose={() => setEmptying(null)} />
    </div>
  );
}

function CategorySheet({ category, onClose }: { category: Category | "new" | null; onClose: () => void }) {
  const round = useRound(!!category);
  const [last, setLast] = useState(category);
  if (category && category !== last) setLast(category);
  return last ? <CategoryWindow key={round} category={last === "new" ? null : last} isOpen={!!category} onClose={onClose} /> : null;
}

/** The name of a category, and the words for it in the WhatsApp message */
function CategoryWindow({ category, isOpen, onClose }: { category: Category | null; isOpen: boolean; onClose: () => void }) {
  const { site, change, toast } = useAdmin();
  const [name, setName] = useState(category?.name ?? "");
  const [recordings, setRecordings] = useState(category?.recordings ?? "");
  const others = site.categories.filter(({ id }) => id !== category?.id);
  const isTaken = others.some((other) => other.name.trim().toLowerCase() === name.trim().toLowerCase());
  const words = recordings.trim() || name.trim().toLowerCase() || "videos";

  const save = () => {
    const next = { name: name.trim(), recordings: words };
    if (category)
      change("categories", (now) => now.map((entry) => (entry.id === category.id ? { ...entry, ...next } : entry)), `Changed the category ${next.name}`);
    else
      change(
        "categories",
        (now) => [
          ...now,
          {
            id: newCategoryId(
              next.name,
              now.map(({ id }) => id),
            ),
            ...next,
          },
        ],
        `Added the category ${next.name}`,
      );
    toast(category ? `The category ${next.name} is changed.` : `The category ${next.name} is added. Visitors see it once it has a video.`);
    onClose();
  };

  return (
    <Sheet
      title={category ? "Change the category" : "Add a category"}
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn tone="main" disabled={!name.trim() || isTaken} onClick={save}>
            {category ? "Save" : "Add"}
          </Btn>
        </>
      }
    >
      <div className="grid gap-5">
        <TextInput
          label="Name"
          placeholder="For example Weddings"
          value={name}
          onChange={setName}
          error={isTaken ? "There is a category with this name already." : undefined}
          hint="The text on the button above the portfolio."
        />
        <TextInput
          label="Words in the WhatsApp message"
          placeholder={name.trim().toLowerCase() || "wedding videos"}
          value={recordings}
          onChange={setRecordings}
          hint={`When a visitor writes to you from this category, the message says: "I would like clips from my ${words}."`}
        />
      </div>
    </Sheet>
  );
}

function EmptySheet({ category, onClose }: { category: Category | null; onClose: () => void }) {
  const round = useRound(!!category);
  const [last, setLast] = useState(category);
  if (category && category !== last) setLast(category);
  return last ? <EmptyWindow key={round} category={last} isOpen={!!category} onClose={onClose} /> : null;
}

/** Moves the videos of a category to another one before it is deleted */
function EmptyWindow({ category, isOpen, onClose }: { category: Category; isOpen: boolean; onClose: () => void }) {
  const { site, change, toast } = useAdmin();
  const others = site.categories.filter(({ id }) => id !== category.id);
  const [target, setTarget] = useState(others[0]?.id ?? "");
  const videos = site.portfolio.filter((item) => item.category === category.id).length;

  const finish = () => {
    const name = others.find(({ id }) => id === target)!.name;
    const note = `Deleted the category ${category.name} and moved its videos to ${name}`;
    change(
      "portfolio",
      (now) => {
        const there = new Set(now.filter((item) => item.category === target).map(({ mediaId }) => mediaId));
        return now.flatMap((item) => (item.category !== category.id ? item : there.has(item.mediaId) ? [] : { ...item, category: target }));
      },
      note,
    );
    change("categories", (now) => now.filter(({ id }) => id !== category.id), note);
    toast(`${category.name} is deleted. Its videos are in ${name} now.`);
    onClose();
  };

  return (
    <Sheet
      title={`Delete the category ${category.name}?`}
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn tone="danger" disabled={!target} onClick={finish}>
            Move and delete
          </Btn>
        </>
      }
    >
      <div className="grid gap-4">
        <p className="text-[0.9375rem] leading-normal text-pretty text-ink-300">
          {others.length
            ? `It has ${count(videos, "video")}. They need another category first.`
            : "It is the only category, and its videos need one. Add another category first, or take the videos out of the portfolio."}
        </p>
        {others.length > 0 && (
          <Select label="Move the videos to" value={target} onChange={setTarget} options={others.map(({ id, name }) => ({ value: id, label: name }))} />
        )}
      </div>
    </Sheet>
  );
}
