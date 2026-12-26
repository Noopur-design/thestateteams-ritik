"use client";

import { Plus, X } from "lucide-react";
import { useId, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Field, Select, TextArea, TextInput, Toggle } from "@/components/admin/ui";
import { tagsOf } from "./media";

const splitTags = (text: string) =>
  text
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);

/** Words to find a video by. Each is added with Enter, a comma or the button, and removed with a tap. */
export function TagsInput({ value, onChange }: { value: string[]; onChange: (tags: string[]) => void }) {
  const { site } = useAdmin();
  const [text, setText] = useState("");
  const list = useId();
  const add = (more: string) => {
    onChange([...new Set([...value, ...splitTags(more)])]);
    setText("");
  };
  return (
    <Field label="Tags" hint="Words to find it by later, for example podcast or a client.">
      {(field) => (
        <div className="grid gap-2">
          {value.length > 0 && (
            <ul className="flex list-none flex-wrap gap-1.5 p-0">
              {value.map((tag) => (
                <li key={tag}>
                  <button
                    type="button"
                    aria-label={`Remove the tag ${tag}`}
                    onClick={() => onChange(value.filter((entry) => entry !== tag))}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-neutral-300 px-3.5 text-[0.875rem] leading-none font-medium hover:bg-neutral-500"
                  >
                    {tag}
                    <X className="size-3.5" strokeWidth={2.25} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex gap-2">
            <input
              {...field}
              type="text"
              list={list}
              value={text}
              autoComplete="off"
              autoCapitalize="none"
              placeholder="Add a tag"
              onChange={({ target }) => (target.value.includes(",") ? add(target.value) : setText(target.value))}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                add(text);
              }}
              // What was typed but not added yet would otherwise be lost
              onBlur={() => text.trim() && add(text)}
              className="min-h-11 w-full min-w-0 rounded-[12px] bg-neutral-300 px-3.5 text-[1rem] ring-1 ring-transparent outline-none ring-inset placeholder:text-ink-300/70 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-ink-500"
            />
            <datalist id={list}>
              {tagsOf(site.media)
                .filter((tag) => !value.includes(tag))
                .map((tag) => (
                  <option key={tag} value={tag} />
                ))}
            </datalist>
            <Btn icon={Plus} disabled={!text.trim()} onClick={() => add(text)}>
              Add
            </Btn>
          </div>
        </div>
      )}
    </Field>
  );
}

export type Details = { title: string; alt: string; tags: string[] };

/** Title, description and tags of an entry of the library */
export const DetailFields = ({ value, onChange, hasTitle = true }: { value: Details; onChange: (next: Partial<Details>) => void; hasTitle?: boolean }) => (
  <>
    {hasTitle && <TitleInput value={value.title} onChange={(title) => onChange({ title })} />}
    <TextArea
      label="Description"
      hint="One sentence on what it shows. It is read out to people who cannot see it, and helps Google."
      rows={2}
      value={value.alt}
      onChange={(alt) => onChange({ alt })}
    />
    <TagsInput value={value.tags} onChange={(tags) => onChange({ tags })} />
  </>
);

export function TitleInput({ value, onChange }: { value: string; onChange: (title: string) => void }) {
  // A field that nobody has filled in yet is no mistake
  const [hadText, setHadText] = useState(!!value);
  if (value && !hadText) setHadText(true);
  const isMissing = hadText && !value.trim();
  return (
    <TextInput
      label="Title"
      hint="The name you find it by later."
      value={value}
      onChange={onChange}
      error={isMissing ? "It needs a title, so that you can find it again." : undefined}
    />
  );
}

/** Puts new videos in the portfolio at the same time. An empty category means no. */
export function PortfolioChoice({ value, onChange }: { value: string; onChange: (category: string) => void }) {
  const { categories } = useAdmin().site;
  if (!categories.length) return null;
  return (
    <div className="grid gap-3 rounded-[16px] bg-accent-soft p-4 [&_select]:bg-white">
      <Toggle
        label="Also show it in the portfolio"
        hint="It goes to the top of the portfolio page."
        checked={!!value}
        onChange={(isOn) => onChange(isOn ? categories[0].id : "")}
      />
      {value && <Select label="Category" value={value} onChange={onChange} options={categories.map(({ id, name }) => ({ value: id, label: name }))} />}
    </div>
  );
}
