"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { Btn, Empty, SearchInput, Sheet } from "@/components/admin/ui";
import { NamedIcon } from "@/components/ui/NamedIcon";
import { icons, type IconName } from "@/lib/icons";

const names = Object.keys(icons) as IconName[];
/** "AudioLines" becomes "Audio lines", and "Gamepad2" becomes "Gamepad" */
const spoken = (name: IconName) => {
  const words = name
    .replace(/\d/g, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase();
  return words[0].toUpperCase() + words.slice(1);
};

/** An icon in a green circle, the way the site shows it */
export const IconDot = ({ name }: { name: IconName }) => (
  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-ink-500">
    <NamedIcon name={name} className="size-4.5" />
  </span>
);

/** Shows the icon of an entry, and lets another one be chosen */
export function IconField({ value, onChange }: { value: IconName; onChange: (value: IconName) => void }) {
  const [isOpen, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const found = names.filter((name) => spoken(name).toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <div className="flex items-center gap-3">
      <IconDot name={value} />
      <Btn size="sm" className="min-h-10" onClick={() => setOpen(true)}>
        Change the icon
      </Btn>
      <Sheet title="Choose an icon" isOpen={isOpen} onClose={() => setOpen(false)}>
        <SearchInput label="Search an icon" value={search} onChange={setSearch} />
        {found.length ? (
          <ul className="mt-4 grid list-none grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-2 p-0">
            {found.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={name === value}
                  onClick={() => {
                    onChange(name);
                    setOpen(false);
                  }}
                  className="flex h-full min-h-22 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[14px] bg-neutral-300 px-1.5 py-3 text-center text-[0.8125rem] leading-tight transition-colors hover:bg-neutral-500 aria-pressed:bg-accent"
                >
                  <NamedIcon name={name} className="size-6" />
                  {spoken(name)}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4">
            <Empty icon={Search} title="No icon with this name" text="Try a simple English word, such as mic, phone or star." />
          </div>
        )}
      </Sheet>
    </div>
  );
}
