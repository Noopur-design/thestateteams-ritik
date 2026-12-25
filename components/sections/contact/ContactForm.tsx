"use client";

import { useEffect, useRef, useState } from "react";
import { Form, type FormValues } from "@/components/ui/form/Form";
import { PersonFields, SelectField, TextArea } from "@/components/ui/form/fields";
import { Modal, type ModalHandle } from "@/components/ui/Modal";

/** The page of the booking service. Without it the form only shows its thank you message. */
const SCHEDULER_URL = process.env.NEXT_PUBLIC_SCHEDULER_URL;

/** Time to read the thank you message before the booking window opens */
const SCHEDULER_DELAY = 1500;

const referrals = [
  "LinkedIn",
  "Instagram",
  "TikTok",
  "Google Search",
  "Recommendation",
  "Attended a Webinar",
  "Used Slate at past job",
  "Rachel Karten Newsletter",
  "Other",
];

/** The form to ask for a demo. When it is sent, a window opens to pick a time. */
export function ContactForm() {
  const [sent, setSent] = useState<FormValues>();
  return (
    <>
      <Form name="demo" successMessage="Thanks. We received your request." onSuccess={setSent}>
        <PersonFields />
        <SelectField label="How did you hear about us?" name="referral" options={referrals} />
        <TextArea label="How can we help you?" name="message" placeholder="Type here" />
      </Form>
      {SCHEDULER_URL && <Scheduler url={SCHEDULER_URL} visitor={sent} />}
    </>
  );
}

/** The booking window, filled in with what the visitor already told us */
function Scheduler({ url, visitor }: { url: string; visitor?: FormValues }) {
  const modal = useRef<ModalHandle>(null);

  useEffect(() => {
    if (!visitor) return;
    const timer = window.setTimeout(() => modal.current?.open(), SCHEDULER_DELAY);
    return () => window.clearTimeout(timer);
  }, [visitor]);

  return (
    <Modal ref={modal} label="Next step: book your demo" trigger={null} className="is-scheduler">
      <h2 className="heading-sm pr-14 text-forest-500">Next step: book your demo</h2>
      <div className="c-modal_scheduler">
        {visitor && (
          <iframe
            title="Next step: book your demo"
            src={getSchedulerAddress(url, visitor)}
            sandbox="allow-scripts allow-forms allow-same-origin allow-top-navigation-by-user-activation allow-popups"
          />
        )}
      </div>
    </Modal>
  );
}

function getSchedulerAddress(url: string, { email = "", firstName = "", lastName = "", company = "", phone = "" }: FormValues) {
  const address = new URL(url);
  address.searchParams.set("email", email);
  address.searchParams.set("PersonFirstName", firstName);
  address.searchParams.set("PersonLastName", lastName);
  address.searchParams.set("company", company);
  // The booking service knows its phone field by this id
  address.searchParams.set("37f2d504-d2d7-4062-a236-c50adad5cfe9", phone);
  return address.href;
}
