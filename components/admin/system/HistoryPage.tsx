"use client";

import { Suspense } from "react";
import { Page, Tabs } from "@/components/admin/ui";
import { BackupTab } from "./BackupTab";
import { ChangesTab } from "./ChangesTab";
import { useTab } from "./useTab";
import { VersionsTab } from "./VersionsTab";

const tabs = [
  { value: "changes", label: "Changes", Content: ChangesTab },
  { value: "versions", label: "Published versions", Content: VersionsTab },
  { value: "backup", label: "Backup", Content: BackupTab },
];

export function HistoryPage() {
  return (
    <Suspense>
      <History />
    </Suspense>
  );
}

function History() {
  const [tab, setTab] = useTab(tabs);
  const { Content } = tabs.find(({ value }) => value === tab)!;
  return (
    <Page title="History and backup" text="See what was changed, go back to an older version of the website, and keep a copy of everything.">
      <Tabs label="Show" items={tabs} value={tab} onChange={setTab} />
      <Content />
    </Page>
  );
}
