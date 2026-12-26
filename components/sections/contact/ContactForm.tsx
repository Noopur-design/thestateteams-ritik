"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Form } from "@/components/ui/form/Form";
import { SelectField, TextArea, TextField } from "@/components/ui/form/fields";
import { clipTiers, customTier } from "@/content/pricing";

const contentTypes = ["Podcasts", "Talking-head videos", "Interviews", "Gaming", "Lessons and courses", "Business videos", "Livestreams", "A mix, or something else"];

const volumes = [...clipTiers.map((clips) => ({ id: String(clips), label: `${clips} clips` })), { id: "custom", label: `${customTier.clips} clips` }];

/** The form to start working with us */
export const ContactForm = () => (
  <Form name="contact" successMessage="Thanks. We received your message and will get back to you.">
    <div className="grid grid-cols-1 gap-fluid-sm sm:grid-cols-2">
      <TextField label="Name" name="name" autoComplete="name" placeholder="Jane Smith" required />
      <TextField label="Phone or WhatsApp" name="phone" type="tel" autoComplete="tel" placeholder="Optional" />
    </div>
    <TextField label="Email" name="email" type="email" autoComplete="email" placeholder="jane@example.com" required />
    <div className="grid grid-cols-1 gap-fluid-sm sm:grid-cols-2">
      <SelectField label="What do you record?" name="contentType" options={contentTypes} />
      <Suspense fallback={<VolumeField />}>
        <VolumeFromAddress />
      </Suspense>
    </div>
    <TextArea label="Anything else?" name="message" rows={3} placeholder="Links to your channel, a style you like, a deadline" />
  </Form>
);

const VolumeField = ({ plan }: { plan?: string | null }) => (
  <SelectField
    key={plan}
    label="Clips a month"
    name="clipsPerMonth"
    options={[...volumes.map(({ label }) => label), "Not sure yet"]}
    defaultValue={volumes.find(({ id }) => id === plan)?.label}
  />
);

/** The buttons of the plans lead here with ?plan=100, ?plan=custom and so on */
const VolumeFromAddress = () => <VolumeField plan={useSearchParams().get("plan")} />;
