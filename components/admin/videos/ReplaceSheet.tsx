"use client";

import { ArrowDown } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Sheet } from "@/components/admin/ui";
import type { MediaItem } from "@/lib/cms/types";
import { count, isVideo, useRound } from "./media";
import { CardThumb } from "./Thumb";
import { UsesList } from "./UsesList";
import { useLibrary } from "./useLibrary";
import { VideoPicker } from "./VideoPicker";

type Props = { isOpen: boolean; onClose: () => void };

/** Puts one video in all places of another */
export function ReplaceSheet(props: Props) {
  const round = useRound(props.isOpen);
  return round ? <ReplaceWindow key={round} {...props} /> : null;
}

function ReplaceWindow({ isOpen, onClose }: Props) {
  const { toast } = useAdmin();
  const { media, usesOf, swap } = useLibrary();
  const [oldId, setOld] = useState<string | null>(null);
  const [nextId, setNext] = useState<string | null>(null);
  const [picking, setPicking] = useState<"" | "old" | "next">("");
  const old = media.find(({ id }) => id === oldId);
  const next = media.find(({ id }) => id === nextId);
  const uses = oldId ? usesOf(oldId) : [];
  const used = media.filter((item) => isVideo(item) && usesOf(item.id).length).map(({ id }) => id);

  return (
    <>
      <Sheet
        title="Replace a video everywhere"
        isOpen={isOpen}
        onClose={onClose}
        footer={
          <>
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn
              tone="main"
              disabled={!old || !next}
              onClick={() => {
                if (!old || !next) return;
                swap([old.id], next.id, `Replaced "${old.title}" with "${next.title}" everywhere`);
                toast(`"${next.title}" is in ${count(uses.length, "place")} now. Publish to show it on the site.`);
                onClose();
              }}
            >
              {uses.length ? `Replace in ${count(uses.length, "place")}` : "Replace"}
            </Btn>
          </>
        }
      >
        <div className="grid gap-4">
          <p className="text-[0.9375rem] leading-normal text-pretty text-ink-300">
            Every page, the moving row and the portfolio get the new video. The old one stays in your uploads.
          </p>
          <div className="grid gap-2">
            <Pick label="This video goes" item={old} onChoose={() => setPicking("old")} />
            <ArrowDown className="mx-auto size-5 text-ink-300" aria-hidden="true" />
            <Pick label="This one takes its place" item={next} onChoose={() => setPicking("next")} />
          </div>
          {uses.length > 0 && <UsesList uses={uses} isPlain />}
        </div>
      </Sheet>
      <VideoPicker
        title="Which video should go?"
        isOpen={picking === "old"}
        onClose={() => setPicking("")}
        only={used}
        current={oldId}
        onPick={(id) => {
          setOld(id);
          if (id === nextId) setNext(null);
        }}
      />
      <VideoPicker
        title="Which video takes its place?"
        isOpen={picking === "next"}
        onClose={() => setPicking("")}
        without={oldId ? [oldId] : []}
        current={nextId}
        onPick={setNext}
      />
    </>
  );
}

const Pick = ({ label, item, onChoose }: { label: string; item: MediaItem | undefined; onChoose: () => void }) => (
  <div className="flex items-center gap-4 rounded-[16px] p-3 ring-1 ring-ink-500/15 ring-inset">
    <CardThumb item={item} className="w-14" />
    <div className="min-w-0 grow">
      <p className="text-[0.8125rem] leading-snug text-ink-300">{label}</p>
      <p className="mt-0.5 text-[0.9375rem] leading-snug font-semibold text-pretty">{item?.title ?? "Not chosen yet"}</p>
    </div>
    <Btn size="sm" className="min-h-10" tone={item ? "plain" : "main"} onClick={onChoose}>
      {item ? "Change" : "Choose"}
    </Btn>
  </div>
);
