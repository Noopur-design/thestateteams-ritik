"use client";

import clsx from "clsx";
import { FilePlus2 } from "lucide-react";
import { useRef, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Sheet, Tabs } from "@/components/admin/ui";
import type { MediaItem } from "@/lib/cms/types";
import { MOST_BYTES } from "@/lib/cms/upload-rules";
import { PortfolioChoice } from "./fields";
import { FileCard } from "./FileCard";
import { count, isVideo, useRound, weight } from "./media";
import { reasonOf } from "./read-file";
import { useFileDrafts } from "./useFileDrafts";
import { useLibrary } from "./useLibrary";
import { useYouTubeDraft } from "./useYouTubeDraft";
import { YouTubeForm } from "./YouTubeForm";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  /** Hands over what was added, once the window closes */
  onAdded?: (items: MediaItem[]) => void;
  /** Already chosen: the new videos also go into this category of the portfolio */
  category?: string;
  /** Pictures cannot stand where the site shows a video */
  onlyVideos?: boolean;
  /** Puts another file or link into this entry, and every place keeps it */
  replaces?: MediaItem;
};

/** The upload window: a file from the device or a YouTube link, with title, thumbnail and tags */
export function UploadSheet(props: Props) {
  const round = useRound(props.isOpen);
  return round ? <UploadWindow key={round} {...props} /> : null;
}

function UploadWindow({ isOpen, onClose, onAdded, category: firstCategory = "", onlyVideos, replaces }: Props) {
  const { toast, confirm, isLive } = useAdmin();
  const { media, add, update, canEdit } = useLibrary();
  const isPicture = replaces?.kind === "image";
  const [way, setWay] = useState<"file" | "youtube">(replaces?.kind === "youtube" ? "youtube" : "file");
  const [category, setCategory] = useState(firstCategory);
  const [isSaving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const added = useRef<MediaItem[]>([]);
  const content = useRef<HTMLDivElement>(null);
  const files = useFileDrafts({ takes: isPicture ? "image" : onlyVideos || replaces ? "file" : "all" });
  const youtube = useYouTubeDraft();
  const reason = (error: unknown) =>
    reasonOf(error, isLive ? "This could not be saved. Please try again." : "This could not be saved. The storage of this browser may be full.");

  const { drafts } = files;
  const ready = drafts.filter(({ status }) => status === "ready");
  const isReading = drafts.some(({ status }) => status === "reading");
  const canSave =
    canEdit &&
    !isSaving &&
    (way === "file"
      ? ready.length > 0 && !isReading && ready.every(({ title }) => title.trim())
      : !!youtube.id && youtube.status !== "refused" && youtube.status !== "asking" && (!!replaces || !!youtube.details.title.trim()));

  const finish = () => {
    onClose();
    if (added.current.length) onAdded?.(added.current);
  };
  const close = async () => {
    if (isSaving) return;
    const isStarted = ready.length > 0 || isReading || (way === "youtube" && !!youtube.id);
    const yes =
      !isStarted ||
      (await confirm({
        title: "Close without adding?",
        text: "What you chose here is not in your uploads yet.",
        action: "Close without adding",
        isDangerous: true,
      }));
    if (yes) return finish();
    // Pressing Escape several times closes a window without asking. What was chosen is still there, so it opens again.
    const dialog = content.current?.closest("dialog");
    if (dialog && !dialog.open) dialog.showModal();
  };

  const keep = (items: MediaItem[]) => {
    if (!items.length) return;
    add(items, category || undefined);
    added.current = [...added.current, ...items];
  };
  const replace = ([item]: MediaItem[]) => {
    if (!replaces || !item) return;
    const { kind, src, poster, width, height, duration, size, hasSound } = item;
    update(replaces.id, { kind, src, poster, width, height, duration, size, hasSound }, `Replaced the ${isPicture ? "picture" : "video"} "${replaces.title}"`);
    toast(`Replaced. Every place that shows "${replaces.title}" has the new one.`);
    onClose();
  };

  const save = async () => {
    setSaving(true);
    setMessage("");
    try {
      const items = way === "file" ? await files.save() : [await youtube.save()];
      if (replaces) return replace(items);
      keep(items);
      const isAllDone = way === "youtube" || items.length === drafts.length;
      if (!isAllDone) return setMessage(items.length ? `${count(items.length, "file")} added. The rest needs a look.` : "");
      toast(items.length === 1 ? `"${items[0].title}" is in your uploads.` : `${items.length} files are in your uploads.`);
      finish();
    } catch (error) {
      setMessage(reason(error));
    } finally {
      setSaving(false);
    }
  };
  /** For several links in a row */
  const saveAndNext = async () => {
    setSaving(true);
    try {
      const item = await youtube.save();
      keep([item]);
      youtube.clear();
      setMessage(`"${item.title}" is added. Paste the next link.`);
    } catch (error) {
      setMessage(reason(error));
    } finally {
      setSaving(false);
    }
  };

  const action = replaces
    ? "Replace"
    : way === "youtube" || ready.length < 2
      ? ready[0]?.kind === "image" && way === "file"
        ? "Add the picture"
        : "Add the video"
      : `Add ${ready.length} files`;
  const twin = media.find(({ kind, src, id }) => kind === "youtube" && src === youtube.id && id !== replaces?.id);

  return (
    <Sheet
      title={replaces ? `Replace "${replaces.title}"` : firstCategory ? "Upload to the portfolio" : onlyVideos ? "Upload a video" : "Upload"}
      isOpen={isOpen}
      onClose={() => void close()}
      footer={
        <>
          {files.stop ? (
            <Btn onClick={files.stop}>Stop sending</Btn>
          ) : (
            <Btn onClick={() => void close()} disabled={isSaving} className={clsx(way === "youtube" && !replaces && "max-sm:hidden")}>
              {message ? "Close" : "Cancel"}
            </Btn>
          )}
          {way === "youtube" && !replaces && (
            <Btn tone="outline" disabled={!canSave} onClick={() => void saveAndNext()}>
              Add and paste another
            </Btn>
          )}
          <Btn tone="main" disabled={!canSave} onClick={() => void save()}>
            {files.stop ? "Sending …" : isSaving ? "Saving …" : action}
          </Btn>
        </>
      }
    >
      <div ref={content} className="grid gap-5">
        {!isPicture && (
          <Tabs
            label="Where the video comes from"
            value={way}
            onChange={setWay}
            items={[
              { value: "file", label: "Upload a file" },
              { value: "youtube", label: "YouTube link" },
            ]}
          />
        )}
        {message && (
          <p role="status" className="rounded-[12px] bg-accent-soft px-3.5 py-2.5 text-[0.875rem] leading-snug font-medium text-accent-deep">
            {message}
          </p>
        )}
        {way === "file" ? (
          <>
            {!(replaces && drafts.length > 0) && (
              <DropZone
                takesOne={!!replaces}
                isSmall={drafts.length > 0}
                accept={isPicture ? "image/*" : onlyVideos || replaces ? "video/*" : "video/*,image/*"}
                text={
                  isPicture
                    ? "A JPG, PNG or WebP picture"
                    : onlyVideos || replaces
                      ? "MP4, MOV or WebM. Best is a tall video, 9:16."
                      : "Videos as MP4, MOV or WebM, and pictures. Best are tall videos, 9:16."
                }
                onFiles={files.add}
              />
            )}
            {drafts.length > 0 && (
              <ul className="grid list-none gap-3 p-0">
                {drafts.map((draft) => (
                  <FileCard
                    key={draft.id}
                    draft={draft}
                    isReplacing={!!replaces}
                    isOpen={drafts.length === 1}
                    onChange={(next) => files.patch(draft.id, next)}
                    onRemove={() => files.remove(draft.id)}
                  />
                ))}
              </ul>
            )}
          </>
        ) : (
          <YouTubeForm draft={youtube} isReplacing={!!replaces} twin={twin?.title} />
        )}
        {!replaces && (way === "youtube" ? !!youtube.id && youtube.status !== "refused" : ready.some(isVideo)) && (
          <PortfolioChoice value={category} onChange={setCategory} />
        )}
        <p className="text-[0.8125rem] leading-snug text-pretty text-ink-300">
          {way === "file"
            ? isLive
              ? `At most ${weight(MOST_BYTES.video)} for a video and ${weight(MOST_BYTES.image)} for a picture. Keep this page open until everything is sent.`
              : "There is no database yet, so files stay in this browser, and only you can see them on the site."
            : "The video stays on YouTube. The site only shows it, so it takes no space here."}
        </p>
      </div>
    </Sheet>
  );
}

type DropZoneProps = {
  accept: string;
  text: string;
  takesOne: boolean;
  /** One line, once there are files */
  isSmall: boolean;
  onFiles: (files: File[]) => void;
};

/** A button for choosing files, which can also be dropped on it */
function DropZone({ accept, text, takesOne, isSmall, onFiles }: DropZoneProps) {
  const input = useRef<HTMLInputElement>(null);
  const [isOver, setOver] = useState(false);
  const take = (list: FileList | null) => {
    const files = [...(list ?? [])].slice(0, takesOne ? 1 : undefined);
    if (files.length) onFiles(files);
  };
  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget as Node | null) && setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        take(event.dataTransfer.files);
      }}
      className={clsx(
        "flex items-center rounded-[16px] border-2 border-dashed transition-colors",
        isSmall ? "flex-wrap gap-3 p-2.5" : "flex-col gap-2.5 px-5 py-7 text-center",
        isOver ? "border-accent-deep bg-accent-soft" : "border-ink-500/20 bg-neutral-300",
      )}
    >
      {!isSmall && <FilePlus2 className="size-7 text-ink-300" strokeWidth={1.5} aria-hidden="true" />}
      <Btn tone={isSmall ? "outline" : "main"} onClick={() => input.current?.click()}>
        {takesOne ? "Choose a file" : isSmall ? "Choose more files" : "Choose files"}
      </Btn>
      <p className={clsx("text-[0.875rem] leading-snug text-pretty text-ink-300", isSmall && "max-md:hidden")}>
        {!isSmall && text} <span className="max-md:hidden">{isSmall ? "Or drop them here." : `You can also drop ${takesOne ? "it" : "them"} here.`}</span>
      </p>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={!takesOne}
        className="hidden"
        aria-label="Files to upload"
        onChange={(event) => {
          take(event.target.files);
          event.target.value = "";
        }}
      />
    </div>
  );
}
