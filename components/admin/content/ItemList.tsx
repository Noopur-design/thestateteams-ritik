"use client";

import clsx from "clsx";
import { ChevronDown, List, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Empty, IconBtn, moved, MoveButtons, newId, Tag, TextInput } from "@/components/admin/ui";
import { showInPreview } from "@/components/admin/SitePreview";

/** "a step", "an article" */
const oneOf = (noun: string) => `${/^[aeiou]/.test(noun) ? "an" : "a"} ${noun}`;

/** Hands the next list over as a function, so that two quick changes do not overwrite each other */
export type ChangeList<T> = (next: (items: T[]) => T[], note: string) => void;

/** A key for every entry of a list without ids. The keys move along, so an open entry stays open and the cursor stays in its field. */
export function useKeys(count: number) {
  const [keys, setKeys] = useState<string[]>(() => Array.from({ length: count }, newId));
  if (keys.length !== count) setKeys(Array.from({ length: count }, (_, i) => keys[i] ?? newId()));
  return [keys, setKeys] as const;
}

const without = <T,>(list: T[], index: number) => list.filter((_, i) => i !== index);
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

type Props<T> = {
  items: T[];
  onChange: ChangeList<T>;
  /** What one entry is called, e.g. "step" */
  noun: string;
  title: (item: T) => string;
  text?: (item: T) => string;
  /** An icon or picture on the left */
  lead?: (item: T) => ReactNode;
  tags?: (item: T) => ReactNode;
  /** A new entry. It opens right away, with its first field selected. */
  create: () => T;
  /** How many have to stay */
  least?: number;
  /** Puts the entries in this order by itself, instead of buttons to move them */
  order?: (a: T, b: T) => number;
  /** For a search: only these are shown */
  isFound?: (item: T) => boolean;
  /** Stands there while the list is empty */
  emptyText?: string;
  /** Entries with an id are followed by it, also if somebody else adds one in the meantime */
  idOf?: (item: T) => string;
  /** The fields of an entry that is open */
  children: (item: T, set: (item: T) => void) => ReactNode;
};

/** A list whose entries fold open to be edited. They can be added, moved and removed. */
export function ItemList<T>({ items, onChange, noun, title, text, lead, tags, create, least = 0, order, isFound, emptyText, idOf, children }: Props<T>) {
  const { confirm } = useAdmin();
  const [places, setKeys] = useKeys(items.length);
  const keys = idOf ? items.map(idOf) : places;
  const [open, setOpen] = useState<string[]>([]);
  const [newest, setNewest] = useState("");

  const toggle = (key: string) => setOpen(open.includes(key) ? open.filter((other) => other !== key) : [...open, key]);
  const add = () => {
    const item = create();
    const key = idOf ? idOf(item) : newId();
    setKeys([...keys, key]);
    setOpen([...open, key]);
    setNewest(key);
    onChange((list) => [...list, item], `Added ${oneOf(noun)}`);
  };
  const move = (from: number, to: number) => {
    setKeys(moved(keys, from, to));
    onChange((list) => moved(list, from, to), `Moved ${oneOf(noun)}`);
  };
  const remove = async (index: number) => {
    const name = title(items[index]).trim();
    const isSure = await confirm({
      title: `Remove this ${noun}?`,
      text: `${name ? `“${name}”` : "It"} is gone from the website after you publish.`,
      action: "Remove",
      isDangerous: true,
    });
    if (!isSure) return;
    setKeys(without(keys, index));
    onChange((list) => (idOf ? list.filter((item) => idOf(item) !== keys[index]) : without(list, index)), `Removed ${oneOf(noun)}${name ? `: ${name}` : ""}`);
  };
  /** Sorts once the cursor has left a field, and not while a number is still being typed */
  const sort = () => {
    if (!order) return;
    const next = items.map((_, i) => i).sort((a, b) => order(items[a], items[b]));
    if (next.every((from, to) => from === to)) return;
    setKeys(next.map((i) => keys[i]));
    onChange((list) => next.map((i) => list[i]), `Sorted the list by itself after a change to ${oneOf(noun)}`);
  };

  return (
    <div className="grid gap-3">
      {items.length === 0 && <Empty icon={List} title={`No ${noun} yet`} text={emptyText} />}
      <ul className="grid list-none gap-2 p-0">
        {items.map((item, i) => {
          const key = keys[i] ?? String(i);
          const isOpen = open.includes(key);
          const name = title(item);
          if (isFound && !isFound(item) && !isOpen) return null;
          const controls = (
            <>
              {!order && !isFound && items.length > 1 && <MoveButtons index={i} count={items.length} name={name || noun} onMove={(to) => move(i, to)} />}
              <IconBtn icon={Trash2} label={`Remove ${name || noun}`} disabled={items.length <= least} onClick={() => void remove(i)} />
            </>
          );
          return (
            <li key={key} onBlur={sort} className="min-w-0 rounded-[16px] ring-1 ring-ink-500/12 ring-inset">
              <div className="flex items-center gap-1.5 p-2">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggle(key)}
                  className="flex min-h-11 min-w-0 grow cursor-pointer items-center gap-3 rounded-[10px] px-2 text-left"
                >
                  <ChevronDown
                    className={clsx("size-4.5 shrink-0 text-ink-300 transition-transform duration-150", !isOpen && "-rotate-90")}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  {lead?.(item)}
                  <span className="min-w-0 grow">
                    <span className="line-clamp-2 text-[0.9375rem] leading-snug font-medium">
                      {name.trim() || `${oneOf(noun).replace("a", "A")} without a name`}
                    </span>
                    {text && !isOpen && <span className="line-clamp-1 text-[0.8125rem] leading-snug text-ink-300">{text(item)}</span>}
                    <span className="flex flex-wrap gap-1.5 not-empty:mt-1.5">
                      {!name.trim() && <Tag tone="bad">Still empty</Tag>}
                      {name.trim() && items.some((other, j) => j !== i && same(title(other), name)) && <Tag tone="warn">There are two of these</Tag>}
                      {tags?.(item)}
                    </span>
                  </span>
                </button>
                <span className="flex shrink-0 gap-1.5 max-sm:hidden">{controls}</span>
              </div>
              {isOpen && (
                <Fields isNew={key === newest} onFocus={() => showInPreview(name)}>
                  {children(item, (next) =>
                    onChange((list) => list.map((old, j) => ((idOf ? idOf(old) === key : j === i) ? next : old)), `Changed ${oneOf(noun)}`),
                  )}
                  {/* A phone has no room for them next to the title */}
                  <div className="flex justify-end gap-1.5 sm:hidden">{controls}</div>
                </Fields>
              )}
            </li>
          );
        })}
      </ul>
      {!isFound && (
        <Btn icon={Plus} className="justify-self-start" onClick={add}>
          Add {oneOf(noun)}
        </Btn>
      )}
    </div>
  );
}

function Fields({ isNew, onFocus, children }: { isNew: boolean; onFocus: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isNew) return;
    const first = box.current?.querySelector<HTMLInputElement>("input, textarea");
    first?.focus();
    first?.select();
  }, [isNew]);
  return (
    <div ref={box} onFocus={onFocus} className="grid gap-4 px-4 pt-1 pb-4">
      {children}
    </div>
  );
}

type LineProps = {
  items: string[];
  onChange: ChangeList<string>;
  noun: string;
  least?: number;
  /** For more than a word or two: on a phone, the buttons go under the field */
  isLong?: boolean;
};

/** A list of short lines, each with one field */
export function LineList({ items, onChange, noun, least = 0, isLong }: LineProps) {
  const { confirm } = useAdmin();
  const [keys, setKeys] = useKeys(items.length);
  const [newest, setNewest] = useState("");
  const remove = async (index: number) => {
    const isSure = await confirm({
      title: `Remove this ${noun}?`,
      text: `${items[index].trim() ? `“${items[index]}”` : "It"} is gone from the website after you publish.`,
      action: "Remove",
      isDangerous: true,
    });
    if (!isSure) return;
    setKeys(without(keys, index));
    onChange((list) => without(list, index), `Removed ${oneOf(noun)}: ${items[index]}`);
  };
  return (
    <div className="grid gap-3">
      <ul className="grid list-none gap-2.5 p-0">
        {items.map((item, i) => {
          const key = keys[i] ?? String(i);
          const isTwice = item.trim() && items.some((other, j) => j !== i && same(other, item));
          return (
            <li key={key} className={clsx("flex items-start gap-1.5", isLong && "max-sm:flex-col")}>
              <Line isNew={key === newest}>
                <TextInput
                  label={`${noun[0].toUpperCase()}${noun.slice(1)} ${i + 1}`}
                  value={item}
                  onChange={(next) => onChange((list) => list.map((old, j) => (j === i ? next : old)), `Changed ${oneOf(noun)}`)}
                  error={!item.trim() ? "Write something here, or remove the line." : isTwice ? "This is in the list twice." : undefined}
                />
              </Line>
              <span className={clsx("mt-[1.5625rem] flex shrink-0 gap-1.5", isLong && "max-sm:mt-0 max-sm:self-end")}>
                <MoveButtons
                  index={i}
                  count={items.length}
                  name={item || noun}
                  onMove={(to) => {
                    setKeys(moved(keys, i, to));
                    onChange((list) => moved(list, i, to), `Moved ${oneOf(noun)}`);
                  }}
                />
                <IconBtn icon={Trash2} label={`Remove ${item || noun}`} disabled={items.length <= least} onClick={() => void remove(i)} />
              </span>
            </li>
          );
        })}
      </ul>
      <Btn
        icon={Plus}
        className="justify-self-start"
        onClick={() => {
          const key = newId();
          setKeys([...keys, key]);
          setNewest(key);
          onChange((list) => [...list, `New ${noun}`], `Added ${oneOf(noun)}`);
        }}
      >
        Add {oneOf(noun)}
      </Btn>
    </div>
  );
}

function Line({ isNew, children }: { isNew: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isNew) box.current?.querySelector("input")?.select();
  }, [isNew]);
  return (
    <div ref={box} className="w-full min-w-0 grow">
      {children}
    </div>
  );
}
