"use client";

import { useState, type ReactNode } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Sheet } from "@/components/admin/ui";
import type { MediaItem } from "@/lib/cms/types";
import { count, useRound } from "./media";
import { CardThumb } from "./Thumb";
import { UsesList } from "./UsesList";
import { useLibrary } from "./useLibrary";
import { VideoPicker } from "./VideoPicker";

type Props = { items: MediaItem[]; isOpen: boolean; onClose: () => void; onDeleted: () => void };

/** Asks what should happen to the places that show a video before it is deleted */
export function DeleteSheet(props: Props) {
  const round = useRound(props.isOpen);
  return round ? <DeleteWindow key={round} {...props} /> : null;
}

function DeleteWindow({ items, isOpen, onClose, onDeleted }: Props) {
  const { toast } = useAdmin();
  const { media, usesOf, remove } = useLibrary();
  const [way, setWay] = useState<"other" | "empty">("other");
  const [other, setOther] = useState<string | null>(null);
  const [isPicking, setPicking] = useState(false);
  const ids = items.map(({ id }) => id);
  const uses = ids.flatMap(usesOf);
  const what = items.length === 1 ? `"${items[0].title}"` : `${items.length} files`;
  const replacement = media.find(({ id }) => id === other);

  const finish = () => {
    onClose();
    remove(ids, way === "other" ? other : null, `Deleted ${what}`);
    toast(`${what} ${items.length === 1 ? "is" : "are"} deleted.`);
    onDeleted();
  };

  return (
    <>
      <Sheet
        title={`Delete ${what}?`}
        isOpen={isOpen}
        onClose={onClose}
        footer={
          <>
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn tone="danger" disabled={way === "other" && !other} onClick={finish}>
              {way === "other" ? "Replace and delete" : "Delete"}
            </Btn>
          </>
        }
      >
        <div className="grid gap-5">
          <p className="text-[0.9375rem] leading-normal text-pretty text-ink-300">
            {items.length === 1 ? "The site shows it" : "The site shows these videos"} in {count(uses.length, "place")}. What should be there instead?
          </p>
          <fieldset className="grid gap-2">
            <legend className="sr-only">What should be there instead</legend>
            <Choice name="way" isChecked={way === "other"} onChoose={() => setWay("other")} title="Another video" text="It takes over all of these places.">
              {way === "other" && (
                <div className="mt-3 flex items-center gap-3">
                  <CardThumb item={replacement} className="w-12" />
                  <p className="min-w-0 grow text-[0.9375rem] leading-snug font-medium">{replacement?.title ?? "Not chosen yet"}</p>
                  <Btn size="sm" tone={replacement ? "outline" : "main"} onClick={() => setPicking(true)}>
                    {replacement ? "Change" : "Choose"}
                  </Btn>
                </div>
              )}
            </Choice>
            <Choice
              name="way"
              isChecked={way === "empty"}
              onChoose={() => setWay("empty")}
              title="No video"
              text="Cards show your logo, other places only their text. Rows of clips and the portfolio go on without it."
            />
          </fieldset>
          <UsesList uses={uses} isPlain />
        </div>
      </Sheet>
      <VideoPicker title="Video that takes over" isOpen={isPicking} onClose={() => setPicking(false)} without={ids} current={other} onPick={setOther} />
    </>
  );
}

const Choice = ({
  name,
  isChecked,
  onChoose,
  title,
  text,
  children,
}: {
  name: string;
  isChecked: boolean;
  onChoose: () => void;
  title: string;
  text: string;
  children?: ReactNode;
}) => (
  <div className="rounded-[16px] p-4 ring-1 ring-ink-500/15 ring-inset has-checked:ring-2 has-checked:ring-ink-500">
    <label className="flex cursor-pointer items-start gap-3">
      <input type="radio" name={name} checked={isChecked} onChange={onChoose} className="mt-0.5 size-5 shrink-0 accent-ink-500" />
      <span>
        <span className="block text-[0.9375rem] leading-snug font-medium">{title}</span>
        <span className="mt-0.5 block text-[0.8125rem] leading-snug text-pretty text-ink-300">{text}</span>
      </span>
    </label>
    {children}
  </div>
);
