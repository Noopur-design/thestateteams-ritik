"use client";

import { Percent, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, BtnLink, Page, Panel, Tag, TextArea, TextInput } from "@/components/admin/ui";
import { daysOf, monthlyTotal, rupees } from "@/lib/cms/pricing";
import type { Plan, Pricing } from "@/lib/cms/types";
import { ChangePrices } from "./ChangePrices";
import { ItemList, LineList } from "./ItemList";
import { mistakesIn, textsWithOldNumbers } from "./price-checks";
import { PlanFields } from "./PlanFields";
import { TrialPanel } from "./TrialPanel";
import { showInPreview, WithPreview } from "@/components/admin/SitePreview";

const nameOf = ({ clips }: Plan) => `${clips} clips a month`;

/** The plans and everything that is written on their cards */
export function PricesPage() {
  const { site, change } = useAdmin();
  const { pricing } = site;
  const { trial, plans, speeds, facts, customTitle, customText, extrasNote } = pricing;
  const [isChanging, setChanging] = useState(false);
  const set = (part: Partial<Pricing>, note: string) => change("pricing", (now) => ({ ...now, ...part }), note);
  const changePlans = (next: (plans: Plan[]) => Plan[], note: string) => change("pricing", (now) => ({ ...now, plans: next(now.plans) }), note);
  const wrong = [
    ...(trial.isOn && !(trial.clips && trial.price && trial.days) ? ["the trial"] : []),
    ...plans.filter((plan) => mistakesIn(plan, pricing).length > 0).map(nameOf),
  ];

  return (
    <Page
      title="Prices"
      text="The cards, the table and the answers about prices all follow these numbers."
      actions={
        <Btn icon={Percent} tone="outline" onClick={() => setChanging(true)}>
          Change all prices
        </Btn>
      }
    >
      <WithPreview path="/pricing">
        {wrong.length > 0 && (
          <div role="alert" className="flex gap-3 rounded-[20px] bg-[#fdecea] p-4 text-[#b42318] sm:px-6">
            <TriangleAlert className="mt-0.5 size-5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <p className="text-[0.9375rem] leading-normal text-pretty">
              <strong className="font-semibold">Please check before you publish:</strong> {wrong.join(", ")}. Open the plan, or look at the trial, to see what
              is wrong.
            </p>
          </div>
        )}
        <Panel title="Plans" text="They sort themselves by the number of clips. Open one to change it.">
          <ItemList<Plan>
            items={plans}
            onChange={changePlans}
            noun="plan"
            title={nameOf}
            text={(plan) => `${rupees(monthlyTotal(plan, 0))} in ${daysOf(plan.days[0])}, ${rupees(monthlyTotal(plan, 1))} in ${daysOf(plan.days[1])}`}
            tags={(plan) => (
              <>
                {plan.isRecommended && <Tag tone="good">Recommended</Tag>}
                {mistakesIn(plan, pricing).length > 0 && <Tag tone="bad">Check this</Tag>}
              </>
            )}
            least={1}
            order={(a, b) => a.clips - b.clips}
            create={() => {
              const last = plans[plans.length - 1];
              return { clips: last.clips + 100, days: last.days, prices: last.prices, bestFor: "New plan, write who it suits", pace: "" };
            }}
          >
            {(plan, put) => (
              <PlanFields
                plan={plan}
                set={put}
                onRecommend={(isRecommended) =>
                  changePlans(
                    (list) => list.map((other) => ({ ...other, isRecommended: isRecommended && other === plan })),
                    isRecommended ? `Recommended the plan with ${plan.clips} clips` : "Recommended no plan",
                  )
                }
              />
            )}
          </ItemList>
        </Panel>

        <TrialPanel
          trial={trial}
          hasQuestion={Object.values(site.questions)
            .flat()
            .some(({ auto }) => auto === "trial")}
          onAddQuestion={() =>
            change(
              "questions",
              (now) => ({ ...now, pricing: [{ question: "Can I try you before I choose a plan?", answer: "", auto: "trial" }, ...now.pricing] }),
              "Added a question about the trial",
            )
          }
          set={(next, note = "Changed the trial") => change("pricing", (now) => ({ ...now, trial: { ...now.trial, ...next(now.trial) } }), note)}
        />

        <Panel title="Names of the two delivery speeds" text="The slower one comes first.">
          <div className="grid gap-4 xs:grid-cols-2">
            {speeds.map((name, i) => (
              <TextInput
                key={i}
                label={i ? "The faster one" : "The slower one"}
                value={name}
                onChange={(next) => set({ speeds: i ? [speeds[0], next] : [next, speeds[1]] }, "Renamed a delivery speed")}
                error={!name.trim() ? "The switch on the cards needs a name." : undefined}
              />
            ))}
          </div>
        </Panel>

        <Panel title="Lines on every card" text="What holds for every plan. The cards on the pricing page show them with a tick.">
          <LineList
            items={facts}
            onChange={(next, note) => change("pricing", (now) => ({ ...now, facts: next(now.facts) }), `${note} (cards on the pricing page)`)}
            noun="line"
            isLong
          />
        </Panel>

        <Panel title="Larger volumes" text="The strip under the cards, for visitors who need more clips than your largest plan has.">
          <div className="grid gap-4">
            <TextInput
              label="First words, in bold"
              value={customTitle}
              onChange={(next) => set({ customTitle: next }, "Changed the line for larger volumes")}
              hint="Without these words, the strip is gone from the website."
            />
            <TextInput label="Text" value={customText} onChange={(next) => set({ customText: next }, "Changed the line for larger volumes")} />
          </div>
        </Panel>

        <Panel title="Extra costs" text="Under the table, and the answer to the question about what may cost extra.">
          <TextArea
            label="Note about extra costs"
            value={extrasNote}
            onChange={(next) => set({ extrasNote: next }, "Changed the note about extra costs")}
            onFocus={() => showInPreview(`The prices of the plans are per month and in Indian rupees. ${extrasNote}`)}
          />
        </Panel>

        <OldNumbers />
      </WithPreview>
      <ChangePrices isOpen={isChanging} onClose={() => setChanging(false)} />
    </Page>
  );
}

/** Texts that were written by hand and still name a number that has changed */
function OldNumbers() {
  const found = textsWithOldNumbers(useAdmin().site);
  if (!found.length) return null;
  return (
    <Panel title="Texts with old numbers" text="These texts are written by hand and do not follow your prices. They name something that no plan has any more.">
      <ul className="grid list-none gap-2 p-0">
        {found.map(({ place, text, words, href }) => (
          <li key={place + text} className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] p-3 pl-4 ring-1 ring-ink-500/12 ring-inset">
            <div className="min-w-0 grow basis-56">
              <p className="flex flex-wrap items-center gap-1.5 text-[0.875rem] font-medium">
                {place}
                {words.map((word) => (
                  <Tag key={word} tone="warn">
                    {word}
                  </Tag>
                ))}
              </p>
              <p className="mt-1 line-clamp-2 text-[0.8125rem] leading-snug text-ink-300">{text}</p>
            </div>
            {href && (
              <BtnLink href={href} size="sm" className="min-h-10">
                Change the text
              </BtnLink>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
