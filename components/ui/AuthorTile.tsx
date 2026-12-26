import clsx from "clsx";
import { Poster } from "./Poster";

/** A person's photo, name and job */
export function AuthorTile({
  name,
  role,
  photo,
  className,
}: {
  name: string;
  role?: string;
  /** The address of a picture */ photo?: string;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "c-tile-author relative isolate inline-flex w-full max-w-96 items-center rounded-md gap-4 p-6 max-md:gap-2.5 max-md:p-fluid-sm",
        className,
      )}
    >
      <span
        className="c-tile-author_bg white:bg-neutral-300 pointer-events-none absolute inset-0 -z-1 rounded-[inherit] bg-white in-data-callout-accent:hidden"
        aria-hidden="true"
      />
      {photo && (
        <div className="shrink-0 overflow-hidden rounded-full size-13 max-md:size-10">
          <Poster src={photo} className="size-full object-cover" />
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-md-medium truncate text-ink-500 in-data-callout-white:text-white">{name}</p>
        {role && <p className="text-sm truncate text-ink-300 in-data-callout-white:text-white">{role}</p>}
      </div>
    </div>
  );
}
