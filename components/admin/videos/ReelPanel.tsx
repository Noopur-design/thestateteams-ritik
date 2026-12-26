"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Empty, IconBtn, MoveButtons, moved, newId, Select, Sheet, TextInput } from "@/components/admin/ui";
import { pages } from "@/lib/cms/texts";
import type { ReelItem, SiteDoc } from "@/lib/cms/types";
import { useRound } from "./media";
import { CardThumb } from "./Thumb";
import { VideoPicker } from "./VideoPicker";

/** Fewer leave gaps at the sides of a large screen */
const ENOUGH = 7;

/** The pages that a clip can lead to */
const targetsOf = ({ services, categories }: SiteDoc) => [
  ...services.filter(({ isHidden }) => !isHidden).map(({ slug, name }) => ({ value: `/services/${slug}`, label: `Service: ${name}` })),
  ...pages.filter(({ id }) => id !== "home" && id !== "all" && id !== "service").map(({ path, name }) => ({ value: path as string, label: name as string })),
  ...categories.map(({ id, name }) => ({ value: `/portfolio?category=${id}`, label: `Portfolio: ${name}` })),
];
const targetName = (site: SiteDoc, href: string) => targetsOf(site).find(({ value }) => value === href)?.label ?? href;

/** The moving row at the top of the home page: its clips, their order, and where each one leads */
export function ReelPanel({ put, onLook }: { put?: string; onLook: () => void }) {
  const { site, me, change, confirm, toast } = useAdmin();
  const { reel, media } = site;
  const [isAdding, setAdding] = useState(false);
  const [editing, setEditing] = useState<ReelItem | null>(null);
  const canEdit = me.role !== "viewer";

  const add = (id: string) => {
    const title = media.find((item) => item.id === id)?.title ?? "Clip";
    change("reel", (now) => [...now, { id: newId(), mediaId: id, href: "/portfolio", label: title }], `Added "${title}" to the moving row`);
    onLook();
    toast("The clip is in the moving row. It leads to the portfolio until you change that.");
  };
  const remove = async ({ id, label }: ReelItem) => {
    const yes = await confirm({
      title: `Take "${label}" out of the row?`,
      text: "The video stays in your uploads.",
      action: "Take it out",
      isDangerous: true,
    });
    if (yes) change("reel", (now) => now.filter((item) => item.id !== id), `Took "${label}" out of the moving row`);
  };

  return (
    <div className="grid gap-3">
      {reel.length ? (
        <ol className="grid list-none gap-2 p-0">
          {reel.map((item, i) => {
            const video = media.find(({ id }) => id === item.mediaId);
            return (
              <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[16px] p-3 ring-1 ring-ink-500/12 ring-inset">
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => setEditing(item)}
                  className="flex min-w-0 grow basis-52 cursor-pointer items-center gap-3.5 text-left disabled:cursor-default"
                >
                  <CardThumb item={video} className="w-12" />
                  <span className="min-w-0">
                    <span className="block text-[0.9375rem] leading-snug font-semibold text-pretty">{item.label}</span>
                    <span className="mt-0.5 block text-[0.875rem] leading-snug text-ink-300">{video?.title ?? "No video, so this card stays empty"}</span>
                    <span className="mt-0.5 block text-[0.8125rem] leading-snug text-ink-300">Leads to {targetName(site, item.href)}</span>
                  </span>
                </button>
                {canEdit && (
                  <div className="ml-auto flex items-center gap-1.5">
                    <IconBtn icon={Pencil} label={`Change ${item.label}`} onClick={() => setEditing(item)} />
                    <MoveButtons
                      index={i}
                      count={reel.length}
                      name={item.label}
                      onMove={(to) => change("reel", (now) => moved(now, i, to), "Changed the order of the moving row")}
                    />
                    <IconBtn icon={Trash2} label={`Take ${item.label} out`} onClick={() => void remove(item)} />
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      ) : (
        <Empty icon={Plus} title="The row is empty" text="Without clips, the home page starts with its title and buttons only." />
      )}
      {reel.length > 0 && reel.length < ENOUGH && (
        <p className="text-[0.8125rem] leading-snug text-pretty text-ink-300">
          With fewer than {ENOUGH} clips, large screens show gaps at the sides. The same video may be in the row twice.
        </p>
      )}
      {canEdit && (
        <Btn icon={Plus} tone={put ? "main" : "plain"} className="justify-self-start" onClick={() => (put ? add(put) : setAdding(true))}>
          {put ? "Put it in this row" : "Add a video"}
        </Btn>
      )}
      <VideoPicker title="Add a video to the moving row" isOpen={isAdding} onClose={() => setAdding(false)} onPick={(id) => id && add(id)} />
      <ReelItemSheet item={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function ReelItemSheet({ item, onClose }: { item: ReelItem | null; onClose: () => void }) {
  const round = useRound(!!item);
  const [last, setLast] = useState(item);
  if (item && item !== last) setLast(item);
  return last ? <ReelItemWindow key={round} first={last} isOpen={!!item} onClose={onClose} /> : null;
}

const OWN = "own";

/** One clip of the row: its video, the page it leads to and its name */
function ReelItemWindow({ first, isOpen, onClose }: { first: ReelItem; isOpen: boolean; onClose: () => void }) {
  const { site, change, toast } = useAdmin();
  const [item, setItem] = useState(first);
  const [isPicking, setPicking] = useState(false);
  const targets = targetsOf(site);
  const [hasOwn, setOwn] = useState(!targets.some(({ value }) => value === first.href));
  const video = site.media.find(({ id }) => id === item.mediaId);
  const isWrong = hasOwn && !/^(\/|https:\/\/)/.test(item.href.trim());

  const save = () => {
    const next = { ...item, label: item.label.trim(), href: item.href.trim() };
    change("reel", (now) => now.map((entry) => (entry.id === item.id ? next : entry)), `Changed "${next.label}" in the moving row`);
    toast("The clip is changed. Publish to show it on the site.");
    onClose();
  };

  return (
    <>
      <Sheet
        title="Clip in the moving row"
        isOpen={isOpen}
        onClose={onClose}
        size="sm"
        footer={
          <>
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn tone="main" disabled={!item.label.trim() || isWrong} onClick={save}>
              Save
            </Btn>
          </>
        }
      >
        <div className="grid gap-5">
          <div className="flex items-center gap-4">
            <CardThumb item={video} className="w-20" />
            <div className="grid justify-items-start gap-2.5">
              <p className="text-[0.9375rem] leading-snug font-medium text-pretty">{video?.title ?? "No video"}</p>
              <Btn size="sm" className="min-h-10" onClick={() => setPicking(true)}>
                Change the video
              </Btn>
            </div>
          </div>
          <Select
            label="Leads to"
            value={hasOwn ? OWN : item.href}
            onChange={(value) => {
              setOwn(value === OWN);
              const target = targets.find((entry) => entry.value === value);
              setItem({ ...item, href: target ? value : "", ...(target && item.label === first.label && { label: target.label.replace(/^.*: /, "") }) });
            }}
            options={[...targets, { value: OWN, label: "Another address" }]}
          />
          {hasOwn && (
            <TextInput
              label="Address"
              placeholder="https://"
              inputMode="url"
              autoCapitalize="none"
              value={item.href}
              onChange={(href) => setItem({ ...item, href })}
              error={item.href && isWrong ? "Start with https:// or, for a page of this site, with /" : undefined}
            />
          )}
          <TextInput
            label="Name"
            hint="It is not visible on the page. It is read out to people who cannot see the clip, so say where it leads."
            value={item.label}
            onChange={(label) => setItem({ ...item, label })}
            error={item.label.trim() ? undefined : "The clip needs a name."}
          />
        </div>
      </Sheet>
      <VideoPicker
        title="Clip in the moving row"
        isOpen={isPicking}
        onClose={() => setPicking(false)}
        current={item.mediaId}
        onPick={(id) => id && setItem({ ...item, mediaId: id })}
      />
    </>
  );
}
