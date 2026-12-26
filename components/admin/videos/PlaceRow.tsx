"use client";

import { RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, IconBtn, Tag } from "@/components/admin/ui";
import { firstPlaces, placesOf, videoAt, type Place } from "@/lib/cms/places";
import type { VideoRef } from "@/lib/cms/types";
import { count } from "./media";
import { placeNotes } from "./page-places";
import { CardThumb } from "./Thumb";
import { VideoPicker } from "./VideoPicker";

type Props = {
  place: Place;
  /** The page and the section, where the row stands on its own in a search */
  where?: string;
  /** A video that is looking for a place: one tap puts it here */
  put?: string;
  isMarked?: boolean;
  onLook?: () => void;
};

/** One place on the site: the video it shows, and what can be done with it */
export function PlaceRow({ place, where, put, isMarked, onLook }: Props) {
  const { site, me, change, confirm, toast } = useAdmin();
  const { media } = site;
  const canEdit = me.role !== "viewer";
  const [isPicking, setPicking] = useState(false);
  const { id, label, follows } = place;
  const current = videoAt(site.places, id);
  const item = media.find((entry) => entry.id === current);
  const isFollowing = !!follows && !(id in site.places);
  const main = follows && site.services.find(({ slug }) => follows === `service.${slug}`)?.name;
  const standard = firstPlaces[id];
  const canReset = follows ? !isFollowing : !!standard && standard !== current && media.some((entry) => entry.id === standard);
  /** The places that change with this one */
  const followers = placesOf(site).filter((other) => other.follows === id && !(other.id in site.places)).length;

  const set = (video: VideoRef, note = video ? `Changed the video: ${label}` : `Removed the video: ${label}`) => {
    change("places", (now) => ({ ...now, [id]: video }), note);
    onLook?.();
  };
  const reset = () => {
    if (follows) change("places", ({ [id]: _own, ...others }) => others, `${label} follows the main clip again`);
    else set(standard, `Put the standard video back: ${label}`);
    onLook?.();
  };
  const remove = async () => {
    const yes = await confirm({
      title: "Remove this video?",
      text: `${followers ? `${count(followers, "other place")} of this service will be empty too, because they show the same clip. ` : ""}The video stays in your uploads.`,
      action: "Remove",
      isDangerous: true,
    });
    if (yes) set(null);
  };

  return (
    <li
      id={`place-${id}`}
      className={`flex scroll-mt-24 flex-wrap items-center gap-x-4 gap-y-3 rounded-[16px] p-3 ring-inset ${isMarked ? "bg-accent-soft ring-2 ring-accent-deep" : "ring-1 ring-ink-500/12"}`}
    >
      <div className="flex min-w-0 grow basis-60 items-center gap-3.5">
        <button
          type="button"
          disabled={!canEdit}
          aria-label={`Change the video: ${label}`}
          onClick={() => setPicking(true)}
          className="shrink-0 cursor-pointer rounded-[10px] outline-offset-2 transition-[filter] hover:brightness-90 disabled:cursor-default"
        >
          <CardThumb item={item} className="w-14" />
        </button>
        <div className="min-w-0 [overflow-wrap:anywhere]">
          {where && <p className="mb-0.5 text-[0.8125rem] leading-snug text-ink-300">{where}</p>}
          <p className="text-[0.9375rem] leading-snug font-semibold text-pretty">{label}</p>
          <p className="mt-0.5 text-[0.875rem] leading-snug text-pretty text-ink-300">
            {item?.title ?? (current ? "This video is not in your uploads any more" : "No video here")}
          </p>
          {isFollowing && (
            <p className="mt-1.5">
              <Tag>Same as the main clip of {main}</Tag>
            </p>
          )}
          {placeNotes[id] && <p className="mt-1 text-[0.8125rem] leading-snug text-pretty text-ink-300">{placeNotes[id]}</p>}
        </div>
      </div>
      {canEdit && (
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          {put ? (
            <Btn size="sm" className="min-h-10" tone={put === current ? "plain" : "main"} disabled={put === current} onClick={() => set(put)}>
              {put === current ? "It is here" : "Put it here"}
            </Btn>
          ) : (
            <>
              {canReset && (
                <Btn size="sm" className="min-h-10" tone="outline" icon={RotateCcw} onClick={reset}>
                  {follows ? "Follow again" : "Standard video"}
                </Btn>
              )}
              <Btn size="sm" className="min-h-10" onClick={() => setPicking(true)}>
                {current ? "Change" : "Choose a video"}
              </Btn>
              {current && <IconBtn icon={Trash2} label={`Remove the video: ${label}`} onClick={() => void remove()} />}
            </>
          )}
        </div>
      )}
      <VideoPicker
        title={label}
        isOpen={isPicking}
        onClose={() => setPicking(false)}
        current={current}
        canBeEmpty
        onPick={(video) => {
          set(video);
          toast(video ? "The video is changed. Publish to show it on the site." : "This place is empty now. Publish to show it on the site.");
        }}
      />
    </li>
  );
}
