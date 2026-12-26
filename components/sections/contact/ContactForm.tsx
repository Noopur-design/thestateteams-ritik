"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Form, type FormValues } from "@/components/ui/form/Form";
import { SelectField, TextArea, TextField } from "@/components/ui/form/fields";
import { whatsappLink } from "@/content/links";
import { categories } from "@/content/portfolio";
import { clipTiers, customTier, deliveryModes } from "@/content/pricing";
import { site } from "@/content/site";

const contentTypes = [...categories.map(({ name }) => name), "A mix, or something else"];
const volumes = [...clipTiers.map((clips) => ({ id: String(clips), label: `${clips} clips` })), { id: "custom", label: `${customTier.clips} clips` }];
const speeds = deliveryModes.map(({ id, name, days }) => ({ id: id as string, label: `${name}, ${days} days` }));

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

const PlanFields = ({ plan, delivery }: { plan?: string | null; delivery?: string | null }) => (
  <>
    <SelectField
      key={`plan-${plan}`}
      label="Clips a month"
      name="clipsPerMonth"
      options={[...volumes.map(({ label }) => label), "Not sure yet"]}
      defaultValue={volumes.find(({ id }) => id === plan)?.label}
    />
    <SelectField
      key={`delivery-${delivery}`}
      label="Delivery"
      name="delivery"
      options={[...speeds.map(({ label }) => label), "Not sure yet"]}
      defaultValue={speeds.find(({ id }) => id === delivery)?.label}
    />
  </>
);

/** The buttons of the plans lead here with both choices, e.g. ?plan=300&delivery=priority */
const PlanFromAddress = () => {
  const params = useSearchParams();
  return <PlanFields plan={params.get("plan")} delivery={params.get("delivery")} />;
};
