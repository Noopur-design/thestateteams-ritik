"use client";

import clsx from "clsx";
import { ChevronDown, FileWarning, X } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, IconBtn } from "@/components/admin/ui";
import { DetailFields, TitleInput } from "./fields";
import { advice, length, shapeName, weight } from "./media";
import { BlobImage, ThumbnailChooser } from "./ThumbnailChooser";
import type { FileDraft } from "./useFileDrafts";

type Props = {
  draft: FileDraft;
  onChange: (next: Partial<FileDraft>) => void;
  onRemove: () => void;
  /** Without title and tags, when it replaces something that has them */
  isReplacing: boolean;
  /** Shows description and tags right away */
  isOpen: boolean;
};

/** One chosen file: how far it is, what it is, its thumbnail and its details */
export function FileCard({ draft, onChange, onRemove, isReplacing, isOpen }: Props) {
  const { isLive } = useAdmin();
  const { file, kind, status, progress, error, facts, frames, thumbnail } = draft;
  const isBusy = status === "reading" || status === "saving";
  // The browser keeps a file at once, but sending it to the server takes a while
  const isSending = isLive && status === "saving";
  const known = facts && [
    `${shapeName(facts)}, ${facts.width} × ${facts.height}`,
    length(facts.duration),
    weight(file.size),
    kind === "file" && facts.hasSound !== undefined && (facts.hasSound ? "with sound" : "without sound"),
  ];

  return (
    <li className="rounded-[16px] p-3.5 ring-1 ring-ink-500/12 ring-inset sm:p-4" aria-busy={isBusy}>
      <div className="flex items-start gap-3.5">
        <span
          className={clsx(
            "relative flex w-16 shrink-0 items-center justify-center overflow-hidden rounded-[10px]",
            status === "failed" ? "aspect-square bg-[#fdecea] text-[#b42318]" : "bg-ink-500",
          )}
          style={status === "failed" ? undefined : { aspectRatio: facts ? Math.max(0.5, facts.width / facts.height) : 9 / 16 }}
        >
          {status === "failed" ? (
            <FileWarning className="size-6" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            (thumbnail ?? (kind === "image" ? file : null)) && <BlobImage blob={thumbnail ?? file} className="absolute inset-0 size-full object-cover" />
          )}
        </span>
        <div className="min-w-0 grow">
          <p className="truncate text-[0.9375rem] font-semibold">{file.name}</p>
          {isBusy && (
            <div className="mt-2 grid gap-1.5">
              <div className="h-2 overflow-hidden rounded-full bg-neutral-500">
                <div
                  className={clsx("h-full rounded-full bg-accent-deep transition-[width] duration-200", status === "saving" && !isSending && "animate-pulse")}
                  style={{ width: status === "saving" && !isSending ? "100%" : `${Math.max(4, progress * 100)}%` }}
                />
              </div>
              <p className="text-[0.8125rem] text-ink-300" role="status">
                {isSending
                  ? progress < 1
                    ? `Sending, ${Math.floor(progress * 100)}% of ${weight(file.size)} …`
                    : "Checking the file …"
                  : status === "saving"
                    ? "Saving …"
                    : `Reading the ${kind === "image" ? "picture" : "video"}, ${Math.round(progress * 100)}% …`}
              </p>
            </div>
          )}
          {status === "failed" && (
            <p role="alert" className="mt-1 text-[0.875rem] leading-snug text-pretty text-[#b42318]">
              {error}
            </p>
          )}
          {/* It was read, but could not be saved */}
          {status === "failed" && facts && (
            <Btn size="sm" className="mt-2.5 min-h-10" onClick={() => onChange({ status: "ready", error: undefined })}>
              Try again
            </Btn>
          )}
          {status === "ready" && known && <p className="mt-1 text-[0.8125rem] leading-snug text-ink-300">{known.filter(Boolean).join(", ")}</p>}
        </div>
        {status !== "saving" && <IconBtn icon={X} label={`Take ${file.name} off the list`} onClick={onRemove} />}
      </div>

      {status === "ready" && facts && (
        <div className="mt-4 grid gap-4">
          {advice({ kind, ...facts, size: file.size }).map((text) => (
            <Note key={text}>{text}</Note>
          ))}
          {!isReplacing && <TitleInput value={draft.title} onChange={(title) => onChange({ title })} />}
          {frames.length > 0 && (
            <ThumbnailChooser
              options={frames}
              value={thumbnail}
              ratio={facts.width / facts.height}
              onChange={(picture) => picture instanceof Blob && onChange({ thumbnail: picture })}
            />
          )}
          {!isReplacing && (
            <details open={isOpen} className="group">
              <summary className="flex min-h-10 cursor-pointer list-none items-center gap-1.5 text-[0.875rem] font-medium [&::-webkit-details-marker]:hidden">
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                Description and tags
              </summary>
              <div className="mt-2 grid gap-4">
                <DetailFields hasTitle={false} value={draft} onChange={onChange} />
              </div>
            </details>
          )}
        </div>
      )}
    </li>
  );
}

export const Note = ({ children }: { children: string }) => (
  <p className="rounded-[12px] bg-[#fff1d6] px-3.5 py-2.5 text-[0.875rem] leading-snug text-pretty text-[#7a4b00]">{children}</p>
);
