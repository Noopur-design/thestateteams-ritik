"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { Form, type FormValues } from "@/components/ui/form/Form";
import { SelectField, TextArea, TextField } from "@/components/ui/form/fields";
import { mayBeDemo, useIsLive, useLinks, useSite } from "@/components/cms/SiteProvider";
import { daysOf, isTrialChoice, trialChoice, trialDelivery } from "@/lib/cms/pricing";
import type { Pricing } from "@/lib/cms/types";

const NOT_SURE = "Not sure yet";
const TRIAL = "trial";

/** Every plan has its own two delivery times, and the trial has one. Without a plan, only the names of the speeds are left to choose from. */
const speedsFor = ({ trial, plans, speeds }: Pricing, plan?: string | null) => {
  if (plan === TRIAL && trial.isOn) return [{ id: "0", label: trialDelivery(trial) }];
  const days = plans.find(({ clips }) => String(clips) === plan)?.days;
  return speeds.map((name, i) => ({ id: String(i), label: days ? `${daysOf(days[i])}, ${name}` : i ? `${name}, ready sooner` : name }));
};

/** In the browser of the demo account, a sent form also appears in the enquiries of the admin panel. Nobody else downloads this. */
function keepInDemo({ target }: FormEvent) {
  if (!(target instanceof HTMLFormElement) || !target.checkValidity() || !mayBeDemo()) return;
  const values = Object.fromEntries([...new FormData(target)].map(([key, value]) => [key, String(value).trim()]));
  void import("@/lib/admin/add-lead").then(({ addLead }) => addLead(values));
}

/** The form to start working with us. With a WhatsApp number it opens a chat. The server gets the answers if it stores them, or if there is no chat. */
export function ContactForm() {
  const { name, categories } = useSite();
  const isLive = useIsLive();
  const { whatsappLink } = useLinks();
  const hasChat = !!whatsappLink();

  /** The answers as a WhatsApp message. Questions that were skipped are left out. */
  const toChat = (values: FormValues) =>
    whatsappLink(
      [
        `Hi ${name}, I am ${values.name}.`,
        values.contentType && `I record: ${values.contentType}`,
        values.clipsPerMonth && (isTrialChoice(String(values.clipsPerMonth)) ? values.clipsPerMonth : `Clips a month: ${values.clipsPerMonth}`),
        values.delivery && `Delivery: ${values.delivery}`,
        values.message && `\n${values.message}`,
      ]
        .filter(Boolean)
        .join("\n"),
    );

  return (
    <div className="contents" onSubmit={isLive ? undefined : keepInDemo}>
      <Form
        isStored={isLive}
        {...(hasChat
          ? { toChat, submitLabel: "Continue on WhatsApp", successMessage: "Your message is ready in WhatsApp. Press send there, and we reply in the chat." }
          : { successMessage: "Thanks. We received your message and will get back to you." })}
      >
        {/* From 1000 to 1400 px the form is a narrow column, too narrow for two answers side by side */}
        <div className="grid grid-cols-1 gap-fluid-sm sm:grid-cols-2 md:max-xl:grid-cols-1">
          <TextField label="Name" name="name" autoComplete="name" placeholder="Jane Smith" required />
          {/* In a chat we already have a way to reply */}
          {!hasChat && (
            <>
              <TextField label="Phone or WhatsApp" name="phone" type="tel" autoComplete="tel" placeholder="Optional" />
              <TextField label="Email" name="email" type="email" autoComplete="email" placeholder="jane@example.com" required />
            </>
          )}
          <SelectField label="What do you record?" name="contentType" options={[...categories.map((category) => category.name), "A mix, or something else"]} />
          <Suspense fallback={<PlanFields />}>
            <PlanFromAddress />
          </Suspense>
        </div>
        <TextArea label="Anything else?" name="message" rows={3} placeholder="Links to your channel, clips you like, a deadline" />
      </Form>
    </div>
  );
}

/** The number of clips and the delivery time, which depends on it */
function PlanFields({ plan: firstPlan, delivery: firstDelivery }: { plan?: string | null; delivery?: string | null }) {
  const [plan, setPlan] = useState(firstPlan);
  const [delivery, setDelivery] = useState(firstDelivery);
  const { pricing } = useSite();
  const speeds = speedsFor(pricing, plan);
  const isTrial = plan === TRIAL && pricing.trial.isOn;
  const volumes = [
    ...(pricing.trial.isOn ? [{ id: TRIAL, label: trialChoice(pricing.trial) }] : []),
    ...pricing.plans.map(({ clips }) => ({ id: String(clips), label: `${clips} clips` })),
    { id: "custom", label: `${pricing.plans.at(-1)?.clips ?? ""}+ clips` },
  ];
  return (
    <>
      <SelectField
        label="Clips a month"
        name="clipsPerMonth"
        options={[...volumes.map(({ label }) => label), NOT_SURE]}
        defaultValue={volumes.find(({ id }) => id === firstPlan)?.label}
        onChange={(chosen) => setPlan(volumes.find(({ label }) => label === chosen)?.id)}
      />
      <SelectField
        // Starts again with the times of the new number of clips, and keeps the speed that was chosen
        key={plan}
        label="Delivery"
        name="delivery"
        options={[...speeds.map(({ label }) => label), ...(isTrial ? [] : [NOT_SURE])]}
        defaultValue={isTrial ? speeds[0].label : delivery === NOT_SURE ? NOT_SURE : speeds.find(({ id }) => id === delivery)?.label}
        onChange={(chosen) => !isTrial && setDelivery(speeds.find(({ label }) => label === chosen)?.id ?? chosen)}
      />
    </>
  );
}

/** The buttons of the plans lead here with both choices, e.g. ?plan=300&delivery=1, or ?plan=trial */
const PlanFromAddress = () => {
  const params = useSearchParams();
  return <PlanFields key={params.toString()} plan={params.get("plan")} delivery={params.get("delivery")} />;
};
