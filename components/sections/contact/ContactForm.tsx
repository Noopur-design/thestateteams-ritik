"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Form, type FormValues } from "@/components/ui/form/Form";
import { SelectField, TextArea, TextField } from "@/components/ui/form/fields";
import { whatsappLink } from "@/content/links";
import { categories } from "@/content/portfolio";
import { clipTiers, customTier, deliveryModes } from "@/content/pricing";
import { site } from "@/content/site";

const NOT_SURE = "Not sure yet";
const contentTypes = [...categories.map(({ name }) => name), "A mix, or something else"];
const volumes = [...clipTiers.map((clips) => ({ id: String(clips), label: `${clips} clips` })), { id: "custom", label: `${customTier.clips} clips` }];
/** Every volume has its own delivery times. Without one, only the names of the speeds are left to choose from. */
const speedsFor = (plan?: string | null) =>
  deliveryModes.map(({ id, name, tiers }) => {
    const tier = tiers.find(({ clips }) => String(clips) === plan);
    return { id: id as string, label: tier ? `${tier.days} days, ${name}` : id === "priority" ? `${name}, ready sooner` : name };
  });

/** With a WhatsApp number in content/site.ts the form opens a chat. Without one it is sent to /api/forms. */
const hasChat = !!whatsappLink();

/** The answers as a WhatsApp message. Questions that were skipped are left out. */
const toChat = ({ name, contentType, clipsPerMonth, delivery, message }: FormValues) =>
  whatsappLink(
    [
      `Hi ${site.name}, I am ${name}.`,
      contentType && `I record: ${contentType}`,
      clipsPerMonth && `Clips a month: ${clipsPerMonth}`,
      delivery && `Delivery: ${delivery}`,
      message && `\n${message}`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

/** The form to start working with us */
export const ContactForm = () => (
  <Form
    name="contact"
    {...(hasChat
      ? { toChat, submitLabel: "Continue on WhatsApp", successMessage: "Your message is ready in WhatsApp. Press send there, and we reply in the chat." }
      : { successMessage: "Thanks. We received your message and will get back to you." })}
  >
    <div className="grid grid-cols-1 gap-fluid-sm sm:grid-cols-2">
      <TextField label="Name" name="name" autoComplete="name" placeholder="Jane Smith" required />
      {/* In a chat we already have a way to reply */}
      {!hasChat && (
        <>
          <TextField label="Phone or WhatsApp" name="phone" type="tel" autoComplete="tel" placeholder="Optional" />
          <TextField label="Email" name="email" type="email" autoComplete="email" placeholder="jane@example.com" required />
        </>
      )}
      <SelectField label="What do you record?" name="contentType" options={contentTypes} />
      <Suspense fallback={<PlanFields />}>
        <PlanFromAddress />
      </Suspense>
    </div>
    <TextArea label="Anything else?" name="message" rows={3} placeholder="Links to your channel, clips you like, a deadline" />
  </Form>
);

/** The number of clips and the delivery time, which depends on it */
function PlanFields({ plan: firstPlan, delivery: firstDelivery }: { plan?: string | null; delivery?: string | null }) {
  const [plan, setPlan] = useState(firstPlan);
  const [delivery, setDelivery] = useState(firstDelivery);
  const speeds = speedsFor(plan);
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
        options={[...speeds.map(({ label }) => label), NOT_SURE]}
        defaultValue={delivery === NOT_SURE ? NOT_SURE : speeds.find(({ id }) => id === delivery)?.label}
        onChange={(chosen) => setDelivery(speeds.find(({ label }) => label === chosen)?.id ?? chosen)}
      />
    </>
  );
}

/** The buttons of the plans lead here with both choices, e.g. ?plan=300&delivery=priority */
const PlanFromAddress = () => {
  const params = useSearchParams();
  return <PlanFields key={params.toString()} plan={params.get("plan")} delivery={params.get("delivery")} />;
};
