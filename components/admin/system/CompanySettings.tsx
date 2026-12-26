"use client";

import { useAdmin } from "@/components/admin/AdminProvider";
import { Panel, TextArea, TextInput } from "@/components/admin/ui";

/** The name and the sentence that describe the company on the website */
export function CompanySettings() {
  const { site, change } = useAdmin();
  return (
    <Panel title="Company" text="The name that goes on invoices can be a different one. It is under Invoices.">
      <div className="grid max-w-2xl gap-4">
        <TextInput
          label="Name"
          hint="In the menu, in the footer and in WhatsApp messages. Texts that mention the old name stay as they are."
          error={site.name.trim() ? undefined : "The website needs a name."}
          maxLength={40}
          value={site.name}
          onChange={(name) => change("name", name, "Changed the name of the company")}
        />
        <TextArea
          label="Description"
          hint="One sentence that says what you do, for search engines and link previews."
          rows={3}
          maxLength={200}
          value={site.description}
          onChange={(description) => change("description", description, "Changed the description of the company")}
        />
        <p className="text-[0.875rem] leading-normal text-pretty text-ink-300">
          The logo is a drawing in the files of the website. A developer can change it there.
        </p>
      </div>
    </Panel>
  );
}
