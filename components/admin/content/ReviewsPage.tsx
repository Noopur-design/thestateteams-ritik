"use client";

import { ImageUp, Trash2, UserRound } from "lucide-react";
import { useRef, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, newId, Page, Panel, Tag, TextArea, TextInput, Toggle } from "@/components/admin/ui";
import { Poster } from "@/components/ui/Poster";
import type { Review } from "@/lib/cms/types";
import { saveFile } from "@/lib/cms/workspace";
import { ItemList } from "./ItemList";
import { toSmallSquare } from "./small-picture";
import { WithPreview } from "@/components/admin/SitePreview";

/** What clients say, for the row of quotes on the home page */
export function ReviewsPage() {
  const { site, change } = useAdmin();
  const { reviews, hidden } = site;
  const shown = reviews.filter(({ isHidden }) => !isHidden);
  const isSwitchedOff = hidden.includes("home.reviews");
  return (
    <Page
      title="Reviews"
      text="What clients say about you, on the home page. Only add true reviews here, from clients who allowed you to show their words, name and photo."
    >
      <WithPreview path="/">
        <Panel
          title="Your reviews"
          text={
            isSwitchedOff
              ? "The section with the reviews is hidden at the moment."
              : shown.length
                ? `${shown.length === 1 ? "One review is" : `${shown.length} reviews are`} on the home page after you publish.`
                : "The section appears on the home page once there is a review to show."
          }
        >
          {isSwitchedOff && (
            <div className="mb-4 rounded-[14px] bg-neutral-300 p-4">
              <Toggle
                label="Show the section with the reviews"
                checked={false}
                onChange={() => change("hidden", (list) => list.filter((id) => id !== "home.reviews"), "Showed the section Reviews")}
              />
            </div>
          )}
          <ItemList<Review>
            items={reviews}
            onChange={(next, note) => change("reviews", next, note)}
            noun="review"
            idOf={({ id }) => id}
            title={({ quote }) => quote}
            text={({ name, role }) => [name, role].filter(Boolean).join(", ")}
            lead={({ photo }) => <Photo photo={photo} />}
            tags={({ isHidden, quote, name }) => (
              <>
                {isHidden && <Tag tone="warn">Hidden</Tag>}
                {quote.trim() && !name.trim() && <Tag tone="bad">No name</Tag>}
              </>
            )}
            emptyText="Ask a happy client for one or two sentences, and whether you may show them on your website."
            // Hidden until it is finished, so that an empty quote never gets published by mistake
            create={() => ({ id: newId(), quote: "", name: "", role: "", isHidden: true })}
          >
            {(review, set) => <ReviewFields review={review} set={set} />}
          </ItemList>
        </Panel>
      </WithPreview>
    </Page>
  );
}

const Photo = ({ photo }: { photo?: string }) => (
  <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-500">
    {photo ? <Poster src={photo} /> : <UserRound className="size-5 text-ink-300" strokeWidth={1.75} aria-hidden="true" />}
  </span>
);

function ReviewFields({ review, set }: { review: Review; set: (review: Review) => void }) {
  const { change, toast } = useAdmin();
  const { id, quote, name, role, photo, isHidden } = review;
  const isFinished = !!quote.trim() && !!name.trim();
  // Opening a photo takes a moment, and what was typed in the meantime has to stay
  const setPhoto = (next: string | undefined) =>
    change(
      "reviews",
      (list) => list.map((other) => (other.id === id ? { ...other, photo: next } : other)),
      `${next ? "Changed" : "Removed"} the photo of a review`,
    );
  return (
    <>
      <TextArea
        label="What the client said"
        value={quote}
        onChange={(next) => set({ ...review, quote: next })}
        hint="In their own words. Quotation marks are added by themselves."
        error={!isHidden && !quote.trim() ? "The website shows an empty quote." : undefined}
      />
      <div className="grid gap-4 xs:grid-cols-2">
        <TextInput
          label="Name"
          value={name}
          onChange={(next) => set({ ...review, name: next })}
          error={!isHidden && !name.trim() ? "A review needs a name." : undefined}
        />
        <TextInput label="Job and company" value={role} onChange={(next) => set({ ...review, role: next })} hint="For example: Host of a podcast" />
      </div>
      <PhotoField photo={photo} name={name} onChange={setPhoto} />
      <Toggle
        label="Show on the website"
        hint={isFinished ? undefined : "Fill in the quote and the name first."}
        checked={!isHidden}
        onChange={(isShown) => (isShown && !isFinished ? toast("Fill in the quote and the name first.", "bad") : set({ ...review, isHidden: !isShown }))}
      />
    </>
  );
}

function PhotoField({ photo, name, onChange }: { photo?: string; name: string; onChange: (photo: string | undefined) => void }) {
  const { toast, confirm, me } = useAdmin();
  const input = useRef<HTMLInputElement>(null);
  const [isBusy, setBusy] = useState(false);
  const add = async (file: File | undefined) => {
    if (!file) return;
    if (me.role === "viewer") return toast("This account can look, but not change anything.", "bad");
    setBusy(true);
    try {
      onChange(await saveFile(await toSmallSquare(file)));
    } catch {
      toast("This picture could not be opened. Please try a JPG or PNG.", "bad");
    }
    setBusy(false);
  };
  const remove = async () => {
    if (await confirm({ title: "Remove this photo?", text: "The review stays, without a photo.", action: "Remove", isDangerous: true })) onChange(undefined);
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Photo photo={photo} />
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-label={`Photo of ${name || "the client"}`}
        onChange={(event) => {
          void add(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <Btn size="sm" icon={ImageUp} className="min-h-10" disabled={isBusy} onClick={() => input.current?.click()}>
        {isBusy ? "Opening the photo" : photo ? "Change the photo" : "Add a photo"}
      </Btn>
      {photo && (
        <Btn size="sm" icon={Trash2} className="min-h-10" onClick={() => void remove()}>
          Remove the photo
        </Btn>
      )}
    </div>
  );
}
