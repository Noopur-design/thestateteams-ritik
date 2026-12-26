"use client";

import clsx from "clsx";
import { TextInput } from "@/components/admin/ui";

type Word = { text: string; pieces: { text: string; isGreen: boolean }[]; isGreen: boolean };

/** The words of a title, and which of them stand between stars */
function wordsOf(title: string): Word[] {
  let isGreen = false;
  return title
    .split(" ")
    .filter(Boolean)
    .map((word) => {
      const pieces = word.split("*").map((text, i) => {
        if (i) isGreen = !isGreen;
        return { text, isGreen };
      });
      const filled = pieces.filter(({ text }) => text);
      return { text: filled.map(({ text }) => text).join(""), pieces: filled, isGreen: filled.some((piece) => piece.isGreen) };
    });
}

/** "record." becomes "*record*." */
const inStars = (word: string) => {
  const [, before, core, after] = word.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u) ?? ["", "", word, ""];
  return core ? `${before}*${core}*${after}` : `*${word}*`;
};

export const withoutStars = (title: string) => title.replaceAll("*", "");

function mistakeIn(title: string) {
  if (!title.trim()) return "Without a text, the title is missing on the page.";
  const parts = title.split("*");
  if (parts.length % 2 === 0) return "One star is missing. Put one before the green word and one after it.";
  if (parts.some((part, i) => i % 2 && part.length > 18)) return "The green part is long and may run off the screen of a phone. Mark one short word.";
}

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onFocus?: () => void;
  /** Off for the few titles that have no green word */
  hasGreenWord?: boolean;
};

/** A title where one word can be marked with *stars*, or by tapping it. It shows what the title will look like. */
export function TitleField({ label, value, onChange, onFocus, hasGreenWord = true }: Props) {
  if (!hasGreenWord) {
    const error = !value.trim()
      ? "Without a text, the title is missing on the page."
      : value.includes("*")
        ? "This title has no green word. Please remove the stars."
        : "";
    return <TextInput label={label} value={value} onChange={onChange} onFocus={onFocus} error={error} />;
  }
  const words = wordsOf(value);
  const tap = (index: number) => onChange(words.map(({ text, isGreen }, i) => (i === index && !isGreen ? inStars(text) : text)).join(" "));
  return (
    <div className="grid gap-2">
      <TextInput
        label={label}
        value={value}
        onChange={onChange}
        onFocus={onFocus}
        error={mistakeIn(value)}
        hint="The word between *stars* gets a green background."
      />
      {words.some(({ text }) => text) && (
        <div role="group" aria-label={`Green word in: ${withoutStars(value)}`} className="rounded-[12px] bg-neutral-300 px-3 pt-2 pb-2.5">
          <p className="text-[0.8125rem] leading-snug text-ink-300">This is how it looks. Tap a word to make it green.</p>
          <div className="mt-0.5 flex flex-wrap text-[1.375rem] leading-none font-bold tracking-[-0.03em]">
            {words.map(
              ({ text, pieces, isGreen }, i) =>
                text && (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={isGreen}
                    onClick={() => tap(i)}
                    className="min-h-10 min-w-6 cursor-pointer rounded-[8px] px-[0.13em] hover:bg-neutral-500"
                  >
                    {pieces.map((piece, j) => (
                      <span key={j} className={clsx(piece.isGreen && "rounded-[0.16em] bg-accent box-decoration-clone px-[0.14em] py-[0.06em]")}>
                        {piece.text}
                      </span>
                    ))}
                  </button>
                ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}
