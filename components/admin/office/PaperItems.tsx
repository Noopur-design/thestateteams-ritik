"use client";

import { Plus, Tags, Trash2 } from "lucide-react";
import NextLink from "next/link";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { canOpen } from "@/components/admin/navigation";
import { Btn, Empty, IconBtn, MoveButtons, moved, NumberInput, Panel, Sheet, Tabs, TextArea, TextInput } from "@/components/admin/ui";
import { lineTotal, money, toPaise } from "@/lib/admin/money";
import type { PaperItem } from "@/lib/admin/types";
import { clipsOf, daysOf, type Speed } from "@/lib/cms/pricing";
import { emptyItem, isEmptyItem, planItem, trialItem } from "./papers";

/** The lines of a quotation or invoice */
export function PaperItems({ items, onChange, error }: { items: PaperItem[]; onChange: (items: PaperItem[]) => void; error?: string }) {
  const [isChoosing, setChoosing] = useState(false);
  const change = (id: string, part: Partial<PaperItem>) => onChange(items.map((item) => (item.id === id ? { ...item, ...part } : item)));
  return (
    <Panel
      title="Items"
      actions={
        <>
          <Btn icon={Tags} onClick={() => setChoosing(true)}>
            Add a plan
          </Btn>
          <Btn icon={Plus} onClick={() => onChange([...items, emptyItem()])}>
            Add an item
          </Btn>
        </>
      }
    >
      {error && (
        <p role="alert" data-problem tabIndex={-1} className="mb-3 outline-none text-[0.875rem] text-[#b42318]">
          {error}
        </p>
      )}
      <ul className="grid list-none gap-3 p-0">
        {items.map((item, i) => (
          <li
            key={item.id}
            className="grid gap-x-3 gap-y-3 rounded-[16px] p-3 ring-1 ring-ink-500/12 ring-inset sm:grid-cols-[minmax(0,1fr)_6.5rem_8rem] sm:p-4"
          >
            <TextInput
              label={`Description of item ${i + 1}`}
              error={error && !item.description.trim() && !isEmptyItem(item) ? "Fill in a description." : undefined}
              value={item.description}
              onChange={(description) => change(item.id, { description })}
            />
            <div className="grid grid-cols-2 gap-3 sm:col-span-2 sm:grid-cols-subgrid">
              <NumberInput label="Quantity" step="any" value={item.quantity} onChange={(quantity) => change(item.id, { quantity })} />
              <NumberInput label="Rate in rupees" step="any" value={item.rate} onChange={(rate) => change(item.id, { rate })} />
            </div>
            <TextArea label="More about it" rows={3} value={item.detail} onChange={(detail) => change(item.id, { detail })} />
            <div className="flex items-end justify-between gap-3 sm:col-span-2 sm:flex-col">
              <p className="text-[1.0625rem] font-semibold tabular-nums">
                <span className="sr-only">Amount: </span>
                {money(lineTotal(item))}
              </p>
              <div className="flex gap-1.5">
                {items.length > 1 && <MoveButtons index={i} count={items.length} name={`item ${i + 1}`} onMove={(to) => onChange(moved(items, i, to))} />}
                <IconBtn
                  icon={Trash2}
                  tone="warn"
                  label={`Remove item ${i + 1}`}
                  onClick={() => onChange(items.length > 1 ? items.filter(({ id }) => id !== item.id) : [emptyItem()])}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
      {isChoosing && (
        <PlanSheet
          onClose={() => setChoosing(false)}
          onChoose={(item) => {
            onChange([...items.filter((entry) => !isEmptyItem(entry)), item]);
            setChoosing(false);
          }}
        />
      )}
    </Panel>
  );
}

const PlanRow = ({ name, text, item, onChoose }: { name: string; text: string; item: PaperItem; onChoose: (item: PaperItem) => void }) => (
  <li>
    <button
      type="button"
      onClick={() => onChoose(item)}
      className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-4 rounded-[14px] bg-neutral-300 px-4 py-3 text-left transition-colors hover:bg-neutral-500"
    >
      <span>
        <span className="block text-[1rem] font-semibold">{name}</span>
        <span className="block text-[0.875rem] text-ink-300">{text}</span>
      </span>
      <span className="text-[1.0625rem] font-semibold tabular-nums">{money(lineTotal(item))}</span>
    </button>
  </li>
);

/** The trial, and the plans from the pricing page with both delivery times */
function PlanSheet({ onChoose, onClose }: { onChoose: (item: PaperItem) => void; onClose: () => void }) {
  const { site, me } = useAdmin();
  const { pricing } = site;
  const [speed, setSpeed] = useState<"0" | "1">("0");
  const mode = Number(speed) as Speed;
  return (
    <Sheet title="Add a plan" isOpen onClose={onClose}>
      <div className="grid gap-4">
        <Tabs<"0" | "1">
          label="Delivery time"
          value={speed}
          onChange={setSpeed}
          items={pricing.speeds.map((name, i) => ({ value: i ? "1" : "0", label: name }))}
        />
        {pricing.plans.length || pricing.trial.isOn ? (
          <ul className="grid list-none gap-2 p-0">
            {pricing.trial.isOn && (
              <PlanRow
                name={`Trial with ${clipsOf(pricing.trial.clips)}`}
                text={`Within ${daysOf(pricing.trial.days)}, paid once`}
                item={trialItem(pricing.trial)}
                onChoose={onChoose}
              />
            )}
            {pricing.plans.map((plan) => (
              <PlanRow
                key={plan.clips}
                name={`${plan.clips} clips a month`}
                text={`Within ${daysOf(plan.days[mode])}, ${money(toPaise(plan.prices[mode]))} per clip`}
                item={planItem(plan, mode, pricing)}
                onChoose={onChoose}
              />
            ))}
          </ul>
        ) : (
          <Empty icon={Tags} title="No plans yet" text="Add them on the Prices screen, and they appear here." />
        )}
        <p className="text-[0.875rem] text-ink-300">
          The prices come from the{" "}
          {canOpen(me.role, "site") ? (
            <NextLink href="/admin/prices" className="underline">
              Prices
            </NextLink>
          ) : (
            "Prices"
          )}{" "}
          screen. You can still change the amount on this paper.
        </p>
      </div>
    </Sheet>
  );
}
