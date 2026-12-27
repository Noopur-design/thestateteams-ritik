"use client";

import clsx from "clsx";
import { Check, ImagePlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { readFile } from "@/lib/cms/workspace";
import { readPicture, reasonOf, toThumbnail } from "./read-file";
import { CardThumb } from "./Thumb";

/** A picture that is not saved yet */
export function BlobImage({ blob, alt = "", className }: { blob: Blob; alt?: string; className?: string }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt={alt} className={className} /> : null;
}

type Props = {
  /** Pictures to choose from: moments of the video, or addresses of pictures that YouTube made */
  options: (Blob | string)[];
  value: Blob | string | null;
  onChange: (picture: Blob | string) => void;
  /** Of the video, so that the pictures get its shape */
  ratio: number;
};

/** Pictures side by side, of which one becomes the thumbnail, and a button for an own picture */
export function ThumbnailChooser({ options, value, onChange, ratio }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [own, setOwn] = useState<Blob | null>(() => (value instanceof Blob && !options.includes(value) ? value : null));
  const [error, setError] = useState("");
  const pictures = useAdmin().site.media.filter(({ kind }) => kind === "image");
  const isWide = ratio > 1;
  // YouTube has three pictures, a video file six moments
  const columns =
    options.length > 4 ? (isWide ? "grid-cols-3 sm:grid-cols-4" : "grid-cols-4 sm:grid-cols-8") : isWide ? "grid-cols-2" : "grid-cols-4 sm:grid-cols-5";
  const all = own ? [...options, own] : options;
  const box = clsx("relative block w-full overflow-hidden rounded-[10px]");
  const style = { aspectRatio: Math.max(0.5, Math.min(1.8, ratio)) };

  const takeUploaded = (address: string) =>
    readFile(address)
      .then(takeOwn)
      .catch(() => setError("This picture could not be opened. Please try again."));
  const takeOwn = async (file: Blob | undefined) => {
    if (!file) return;
    setError("");
    try {
      await readPicture(file);
      const picture = await toThumbnail(file);
      setOwn(picture);
      onChange(picture);
    } catch (problem) {
      setError(reasonOf(problem, "This picture could not be read."));
    }
  };

  return (
    <div className="grid gap-1.5">
      <p className="text-[0.875rem] leading-tight font-medium">Thumbnail</p>
      <ul className={clsx("grid list-none gap-2 p-0", columns)}>
        {all.map((option, i) => {
          const isChosen = option === value;
          const label = option === own ? "Your own picture" : typeof option === "string" ? "Picture from YouTube" : `Moment ${i + 1} of the video`;
          return (
            <li key={i}>
              <button
                type="button"
                aria-pressed={isChosen}
                aria-label={label}
                onClick={() => onChange(option)}
                className={clsx(box, "cursor-pointer bg-ink-500 outline-offset-2", isChosen && "ring-3 ring-accent-deep ring-offset-2")}
                style={style}
              >
                {typeof option === "string" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={option} alt="" className="absolute inset-0 size-full object-cover" />
                ) : (
                  <BlobImage blob={option} className="absolute inset-0 size-full object-cover" />
                )}
                {isChosen && (
                  <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-accent-deep text-white">
                    <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                )}
              </button>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            onClick={() => input.current?.click()}
            className={clsx(
              box,
              "flex cursor-pointer flex-col items-center justify-center gap-1.5 bg-neutral-300 px-1 text-center text-[0.75rem] leading-tight font-medium ring-1 ring-ink-500/20 ring-inset hover:bg-neutral-500",
            )}
            style={style}
          >
            <ImagePlus className="size-5" strokeWidth={1.75} aria-hidden="true" />
            Own picture
          </button>
          <input
            ref={input}
            type="file"
            accept="image/*"
            className="hidden"
            aria-label="Own picture for the thumbnail"
            onChange={(event) => {
              void takeOwn(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </li>
      </ul>
      <p className={clsx("text-[0.8125rem] leading-snug", error ? "text-[#b42318]" : "text-ink-300")} role={error ? "alert" : undefined}>
        {error || "It shows until the video plays."}
      </p>
      {pictures.length > 0 && (
        <div className="mt-1 grid gap-1.5">
          <p className="text-[0.8125rem] leading-snug text-ink-300">Or one of the pictures in your uploads:</p>
          <ul className="flex list-none gap-2 overflow-x-auto p-0 pb-1">
            {pictures.map((picture) => (
              <li key={picture.id} className="shrink-0">
                <button
                  type="button"
                  aria-label={`Use the picture ${picture.title}`}
                  onClick={() => void takeUploaded(picture.src)}
                  className="block cursor-pointer rounded-[10px] outline-offset-2 hover:brightness-90"
                >
                  <CardThumb item={picture} className="w-12" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
