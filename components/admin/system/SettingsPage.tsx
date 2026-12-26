"use client";

import { Suspense } from "react";
import { Page, Tabs } from "@/components/admin/ui";
import { CompanySettings } from "./CompanySettings";
import { ContactSettings } from "./ContactSettings";
import { InvoiceSettings } from "./InvoiceSettings";
import { SocialSettings } from "./SocialSettings";
import { useTab } from "./useTab";

const tabs = [
  { value: "contact", label: "Contact", Content: ContactSettings },
  { value: "social", label: "Social profiles", Content: SocialSettings },
  { value: "company", label: "Company", Content: CompanySettings },
  { value: "invoices", label: "Invoices", Content: InvoiceSettings },
];

export function SettingsPage() {
  return (
    <Suspense>
      <Settings />
    </Suspense>
  );
}

function Settings() {
  const [tab, setTab] = useTab(tabs);
  const { Content } = tabs.find(({ value }) => value === tab)!;
  return (
    <Page title="Settings" text="What you type is saved at once. Contact, social profiles and company show on the website after you publish.">
      <Tabs label="Settings for" items={tabs} value={tab} onChange={setTab} />
      <Content />
    </Page>
  );
}
