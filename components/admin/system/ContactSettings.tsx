"use client";

import { Mail, MessageCircle, Phone } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { BtnLink, Panel, TextArea, TextInput } from "@/components/admin/ui";
import { linksOf } from "@/lib/cms/links";
import type { SiteDoc } from "@/lib/cms/types";
import { CheckedInput } from "./CheckedInput";
import { checkEmail, checkPhone, checkWhatsApp } from "./checks";

/** How visitors reach the company */
export function ContactSettings() {
  const { site, change } = useAdmin();
  const { contact, examples } = site;
  const edit = (patch: Partial<SiteDoc["contact"]>) => change("contact", (now) => ({ ...now, ...patch }), "Changed the contact details");
  const editExamples = (patch: Partial<SiteDoc["examples"]>) => change("examples", (now) => ({ ...now, ...patch }), "Changed the example contact details");
  const { whatsappLink, phoneLink } = linksOf(site);

  return (
    <>
      <Panel title="Contact details" text="They are used in the footer, on the contact page and behind every button that opens WhatsApp.">
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <CheckedInput
            label="Phone number"
            hint="Written the way visitors should see it."
            type="tel"
            autoComplete="off"
            check={checkPhone}
            value={contact.phone}
            onChange={(phone) => edit({ phone })}
          />
          <CheckedInput
            label="WhatsApp number"
            hint="With the country code. If it is empty, the buttons lead to the contact form."
            type="tel"
            autoComplete="off"
            check={checkWhatsApp}
            value={contact.whatsapp}
            onChange={(whatsapp) => edit({ whatsapp })}
          />
          <CheckedInput
            label="Email address"
            hint={contact.email ? undefined : `While it is empty, the website shows the example ${examples.email}.`}
            type="email"
            autoComplete="off"
            check={checkEmail}
            value={contact.email}
            onChange={(email) => edit({ email })}
          />
          <TextArea
            label="Address of the office"
            hint={contact.address ? "It stands in the footer." : "While it is empty, the footer shows the example address below."}
            rows={2}
            value={contact.address}
            onChange={(address) => edit({ address })}
          />
          <TextInput
            label="Opening hours"
            hint="For example 10 am to 7 pm (IST). In the footer and on the contact page."
            value={contact.hours}
            onChange={(hours) => edit({ hours })}
          />
        </div>
      </Panel>
      <Panel title="Try them out" text="Each button opens what a visitor would open.">
        <div className="flex flex-wrap gap-2">
          {phoneLink && (
            <BtnLink href={phoneLink} icon={Phone} tone="outline">
              Call the number
            </BtnLink>
          )}
          {whatsappLink() && (
            <BtnLink href={whatsappLink()} target="_blank" icon={MessageCircle} tone="outline">
              Open the WhatsApp chat
            </BtnLink>
          )}
          {contact.email && (
            <BtnLink href={`mailto:${contact.email}`} icon={Mail} tone="outline">
              Write an email
            </BtnLink>
          )}
          {!phoneLink && !whatsappLink() && !contact.email && <p className="text-[0.9375rem] text-ink-300">Fill in a number or an email address first.</p>}
        </div>
      </Panel>
      {(!contact.email || !contact.address) && (
        <Panel
          title="Examples until then"
          text="They stand in for an empty email or office address, as plain text without a link. Search engines never get them."
        >
          <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
            {!contact.email && <TextInput label="Example email address" value={examples.email} onChange={(email) => editExamples({ email })} />}
            {!contact.address && <TextArea label="Example address" rows={2} value={examples.address} onChange={(address) => editExamples({ address })} />}
          </div>
        </Panel>
      )}
    </>
  );
}
