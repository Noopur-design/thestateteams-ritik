"use client";

import { History } from "lucide-react";
import { useMemo, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, day, Empty, Panel, SearchInput, Select } from "@/components/admin/ui";
import type { LogEntry } from "@/lib/admin/types";

const STEP = 40;
const EVERYBODY = "";
const times = [
  { value: "0", label: "Any time" },
  { value: "1", label: "Last 24 hours" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
];

/** Who changed what and when, grouped by day */
export function ChangesTab() {
  const { isLive, log } = useAdmin();
  const [search, setSearch] = useState("");
  const [person, setPerson] = useState(EVERYBODY);
  const [time, setTime] = useState(times[0].value);
  const [shown, setShown] = useState(STEP);
  const [now] = useState(() => Date.now());

  const people = [...new Set(log.map(({ by }) => by))];
  const found = useMemo(() => {
    const words = search.trim().toLowerCase();
    const since = Number(time) ? now - Number(time) * 864e5 : 0;
    return log.filter(({ text, by, at }) => (!person || by === person) && Date.parse(at) >= since && text.toLowerCase().includes(words));
  }, [log, search, person, time, now]);

  const days = new Map<string, LogEntry[]>();
  for (const entry of found.slice(0, shown)) days.set(day(entry.at), [...(days.get(day(entry.at)) ?? []), entry]);

  return (
    <Panel>
      <div className="mb-5 flex flex-wrap items-end gap-3">
        <div className="flex min-w-0 basis-72 grow">
          <SearchInput label="Search the changes" value={search} onChange={setSearch} />
        </div>
        {people.length > 1 && (
          <Select
            className="min-w-36 max-sm:grow"
            label="By"
            options={[{ value: EVERYBODY, label: "Everybody" }, ...people.map((name) => ({ value: name, label: name }))]}
            value={person}
            onChange={setPerson}
          />
        )}
        <Select className="min-w-36 max-sm:grow" label="When" options={times} value={time} onChange={setTime} />
      </div>
      {found.length ? (
        <div className="grid gap-6">
          {[...days].map(([date, entries]) => (
            <section key={date} aria-label={date}>
              <h2 className="text-[0.9375rem] leading-tight font-semibold">{date}</h2>
              <ul className="mt-1 grid list-none divide-y divide-ink-500/10 p-0">
                {entries.map(({ id, at, by, text }) => (
                  <li key={id} className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-3 py-2.5 sm:grid-cols-[3.25rem_minmax(0,1fr)_auto]">
                    <time dateTime={at} className="text-[0.875rem] leading-snug text-ink-300 tabular-nums">
                      {new Date(at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false })}
                    </time>
                    <span className="text-[0.9375rem] leading-snug break-words">{text}</span>
                    <span className="text-[0.8125rem] leading-snug text-ink-300 max-sm:col-start-2">{by}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {found.length > shown && (
            <Btn className="justify-self-center" onClick={() => setShown(shown + STEP)}>
              Show more
            </Btn>
          )}
        </div>
      ) : (
        <Empty
          icon={History}
          title="No change found"
          text="Try another word, another person or a longer time."
          action={
            <Btn
              tone="outline"
              onClick={() => {
                setSearch("");
                setPerson(EVERYBODY);
                setTime(times[0].value);
              }}
            >
              Show all changes
            </Btn>
          }
        />
      )}
      <p className="mt-5 text-[0.8125rem] leading-snug text-ink-300">
        {isLive ? "These are the latest changes. Older ones stay in the database." : "The last 300 changes are kept."}
      </p>
    </Panel>
  );
}
