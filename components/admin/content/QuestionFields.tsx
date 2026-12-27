"use client";

import { PencilLine } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, BtnLink, Select, TextArea, TextInput } from "@/components/admin/ui";
import { answerTo } from "@/lib/cms/pricing";
import type { Question } from "@/lib/cms/types";

type Source = "own" | NonNullable<Question["auto"]>;
const sources: { value: Source; label: string }[] = [
  { value: "own", label: "I write it myself" },
  { value: "speeds", label: "From the prices: how the two speeds differ" },
  { value: "monthly", label: "From the prices: how a monthly price is worked out" },
  { value: "cost", label: "From the prices: what the smallest plan costs" },
  { value: "trial", label: "From the prices: what the trial costs" },
  { value: "extras", label: "From the prices: what may cost extra" },
];

/** A question and its answer, which is either written by hand or worked out from the prices */
export function QuestionFields({ item, set, canFollowPrices }: { item: Question; set: (item: Question) => void; canFollowPrices: boolean }) {
  const { pricing } = useAdmin().site;
  const { question, answer, auto } = item;
  /** An own answer starts with the text that is there now, unless there was one before */
  const choose = (source: Source) =>
    set(source === "own" ? { question, answer: answer.trim() ? answer : answerTo(item, pricing) } : { question, answer, auto: source });
  return (
    <>
      <TextInput label="Question" value={question} onChange={(next) => set({ ...item, question: next })} />
      {auto ? (
        <div className="grid gap-3 rounded-[14px] bg-neutral-300 p-4">
          <div>
            <p className="text-[0.875rem] leading-tight font-medium">Answer on the website</p>
            <p className="mt-1.5 text-[0.9375rem] leading-normal text-pretty">{answerTo(item, pricing)}</p>
          </div>
          <p className="text-[0.8125rem] leading-snug text-pretty text-ink-300">
            {auto === "trial" && !pricing.trial.isOn
              ? "The trial is switched off on Prices, so visitors do not see this question."
              : auto === "extras"
                ? "This is the note about extra costs from Prices. Change it there, and it changes here too."
                : "This answer is worked out from your prices, so it is right by itself when you change them. An answer of your own is not."}
          </p>
          <div className="flex flex-wrap gap-2">
            <Btn size="sm" tone="outline" icon={PencilLine} className="min-h-10" onClick={() => choose("own")}>
              Write my own answer
            </Btn>
            <BtnLink href="/admin/prices" size="sm" tone="outline" className="min-h-10">
              Go to Prices
            </BtnLink>
          </div>
        </div>
      ) : (
        <TextArea
          label="Answer"
          rows={4}
          value={answer}
          onChange={(next) => set({ ...item, answer: next })}
          error={!answer.trim() ? "This question has no answer yet." : undefined}
        />
      )}
      {canFollowPrices && <Select label="Where the answer comes from" value={auto ?? "own"} onChange={choose} options={sources} />}
    </>
  );
}
