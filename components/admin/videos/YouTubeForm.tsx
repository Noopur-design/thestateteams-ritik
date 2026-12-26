"use client";

import { RefreshCw } from "lucide-react";
import { Btn, Tabs, TextInput } from "@/components/admin/ui";
import { DetailFields } from "./fields";
import { Note } from "./FileCard";
import { advice } from "./media";
import { youtubeFrame } from "./Player";
import { ThumbnailChooser } from "./ThumbnailChooser";
import type { useYouTubeDraft } from "./useYouTubeDraft";

type Props = {
  draft: ReturnType<typeof useYouTubeDraft>;
  isReplacing: boolean;
  /** The title of a video in the library with the same link */
  twin?: string;
};

/** The YouTube side of the upload window */
export function YouTubeForm({ draft, isReplacing, twin }: Props) {
  const { link, id, status, error, author, shape, ratio } = draft;
  const isWrong = link.trim() !== "" && !id;
  return (
    <div className="grid gap-4">
      <TextInput
        label="Link of the video"
        placeholder="https://www.youtube.com/shorts/…"
        inputMode="url"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        value={link}
        onChange={draft.setLink}
        error={isWrong ? "There is no YouTube video in this link. Open the video on YouTube, tap Share and copy the link." : undefined}
        hint="Any YouTube link works: a Short, a normal video or the one from the Share button."
      />
      {id && status === "refused" && (
        <div className="flex flex-wrap items-center gap-3 rounded-[12px] bg-[#fdecea] px-3.5 py-3 text-[0.875rem] leading-snug text-[#b42318]" role="alert">
          <p className="min-w-0 grow basis-60">{error}</p>
          <Btn size="sm" tone="outline" icon={RefreshCw} onClick={draft.askAgain}>
            Check again
          </Btn>
        </div>
      )}
      {id && status !== "refused" && (
        <>
          <div className="grid items-start gap-5 sm:grid-cols-[auto_minmax(0,1fr)]">
            <iframe
              key={id}
              src={youtubeFrame(id)}
              title="The video on YouTube"
              allow="encrypted-media; fullscreen; picture-in-picture"
              className="mx-auto block max-w-full rounded-[14px] border-0 bg-ink-500"
              style={{ aspectRatio: ratio, width: shape === "tall" ? "11.5rem" : "20rem" }}
            />
            <div className="grid content-start gap-4">
              <div className="grid gap-1.5">
                <p className="text-[0.875rem] leading-tight font-medium">Shape</p>
                <Tabs
                  label="Shape of the video"
                  value={shape}
                  onChange={draft.setShape}
                  items={[
                    { value: "tall", label: "Short, 9:16" },
                    { value: "wide", label: "Wide, 16:9" },
                  ]}
                />
              </div>
              {draft.pictures.length > 0 && <ThumbnailChooser options={draft.pictures} value={draft.picture} ratio={ratio} onChange={draft.setPicture} />}
            </div>
          </div>
          {twin && <Note>{`This video is already in your uploads as "${twin}".`}</Note>}
          {status === "unknown" && <Note>{error}</Note>}
          {advice({ kind: "youtube", width: ratio, height: 1 }).map((text) => (
            <Note key={text}>{text}</Note>
          ))}
          {!isReplacing && <DetailFields value={draft.details} onChange={draft.change} />}
          <p className="text-[0.8125rem] leading-snug text-pretty text-ink-300" role="status">
            {status === "asking" ? "Asking YouTube for the title …" : author ? `On YouTube by ${author}. ` : ""}
            Only use videos that are yours or that you may show.
          </p>
        </>
      )}
    </div>
  );
}
