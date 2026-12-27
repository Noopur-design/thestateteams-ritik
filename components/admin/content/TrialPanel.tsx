"use client";

import { Plus } from "lucide-react";
import { Btn, NumberInput, Panel, TextInput, Toggle } from "@/components/admin/ui";
import type { Trial } from "@/lib/cms/types";
import { LineList } from "./ItemList";

type Props = { trial: Trial; hasQuestion: boolean; onAddQuestion: () => void; set: (next: (now: Trial) => Partial<Trial>, note?: string) => void };

/** The few clips for a small price. The trial is no plan: it is paid once and has one delivery time. */
export function TrialPanel({ trial, hasQuestion, onAddQuestion, set }: Props) {
  const number = (key: "clips" | "price" | "days", label: string, problem: string, hint?: string) => (
    <NumberInput
      label={label}
      step={1}
      value={trial[key]}
      onChange={(value) => set(() => ({ [key]: Math.round(value) }))}
      hint={hint}
      error={trial.isOn && !trial[key] ? problem : undefined}
    />
  );
  const text = (key: "note" | "bestFor" | "pace", label: string, hint?: string) => (
    <TextInput label={label} value={trial[key]} onChange={(value) => set(() => ({ [key]: value }))} hint={hint} />
  );
  return (
    <Panel title="Trial" text="A few clips for a small price, so that new clients can see your work first. It is the first card and is paid once.">
      <div className="grid gap-4">
        <Toggle
          label="Offer the trial"
          hint="Without it, the card, the question and the choice in the contact form are gone from the website."
          checked={trial.isOn}
          onChange={(isOn) => set(() => ({ isOn }), isOn ? "Offered the trial" : "Stopped offering the trial")}
        />
        {trial.isOn && !hasQuestion && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-neutral-300 p-3 pl-4">
            <p className="text-[0.9375rem] leading-snug">No question on the website explains the trial.</p>
            <Btn size="sm" tone="outline" icon={Plus} className="min-h-10" onClick={onAddQuestion}>
              Add the question
            </Btn>
          </div>
        )}
        <div className="grid gap-4 xs:grid-cols-3">
          {number("clips", "Clips", "How many clips are in it?")}
          {number("price", "Rupees for all clips", "The trial has no price.")}
          {number("days", "Delivered in days", "How many days do you need?")}
        </div>
        {text("note", "Under the delivery time")}
        {text("bestFor", "What it is for", "Only on the pricing page, like the next two.")}
        {text("pace", "Smaller line below it")}
        <div>
          <p className="mb-2 text-[0.875rem] leading-tight font-medium">Lines with a tick</p>
          <LineList items={trial.facts} onChange={(next, note) => set((now) => ({ facts: next(now.facts) }), `${note} (trial)`)} noun="line" isLong />
        </div>
      </div>
    </Panel>
  );
}
