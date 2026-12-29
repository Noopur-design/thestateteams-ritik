"use client";

import { useSite } from "@/components/cms/SiteProvider";

/** Where we are and when somebody answers. While there is no email address or office yet, the examples stand in for them, without a link. */
export function OfficeDetails({ className }: { className?: string }) {
  const { contact, examples } = useSite();
  return (
    <address className={`flex max-w-[30ch] flex-col gap-2 leading-[1.4] text-pretty not-italic ${className ?? ""}`}>
      {!contact.email && <span>{examples.email}</span>}
      <span>{contact.address || examples.address}</span>
      {contact.hours && <span>Open {contact.hours}</span>}
    </address>
  );
}
