"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Form } from "@/components/ui/form/Form";
import { PersonFields, SelectField, TextArea } from "@/components/ui/form/fields";
import { clipTiers, customTier } from "@/content/pricing";

const contentTypes = [
  "Podcasts",
  "Talking-head videos",
  "Interviews",
  "Gaming",
  "Educational content",
  "Business and SaaS content",
  "Livestream recordings",
  "A mix, or something else",
];

const volumes = [...clipTiers.map((clips) => ({ id: String(clips), label: `${clips} clips` })), { id: "custom", label: `${customTier.clips} clips` }];

/** The form to start working with us */
export const ContactForm = () => (
  <Form name="contact" successMessage="Thanks. We received your message and will reply by email.">
    <PersonFields />
    <SelectField label="What do you want us to clip?" name="contentType" options={contentTypes} />
    <Suspense fallback={<VolumeField />}>
      <VolumeFromAddress />
    </Suspense>
    <TextArea label="Tell us about your videos" name="message" placeholder="How long are they, how often do you record, and where do you publish?" />
  </Form>
);

const VolumeField = ({ plan }: { plan?: string | null }) => (
  <SelectField
    key={plan}
    label="How many clips do you need each month?"
    name="clipsPerMonth"
    options={[...volumes.map(({ label }) => label), "Not sure yet"]}
    defaultValue={volumes.find(({ id }) => id === plan)?.label}
  />
);

/** The buttons of the plans lead here with ?plan=launch, ?plan=growth and so on */
const VolumeFromAddress = () => <VolumeField plan={useSearchParams().get("plan")} />;
