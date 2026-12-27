"use client";

import { UserRound } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { roles } from "@/components/admin/system/roles";
import { Empty, Page, Panel } from "@/components/admin/ui";
import { DevicesPanel } from "./DevicesPanel";
import { PasswordPanel } from "./PasswordPanel";
import { SecondStepPanel } from "./SecondStepPanel";

/** The own account: password, second step and devices */
export function AccountPage() {
  const { me, isLive } = useAdmin();
  if (!isLive)
    return (
      <Page title="Your account">
        <Empty icon={UserRound} title="The demo has no accounts" text="Passwords and devices appear here when a database is connected." />
      </Page>
    );
  return (
    <Page title="Your account" text="Only you see this page.">
      <Panel title={me.name}>
        <p className="text-[0.9375rem] leading-normal [overflow-wrap:anywhere]">{me.email}</p>
        <p className="mt-1 text-[0.875rem] leading-normal text-pretty text-ink-300">
          {roles[me.role].name}: {roles[me.role].text}
        </p>
      </Panel>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <PasswordPanel />
        <SecondStepPanel />
      </div>
      <DevicesPanel />
    </Page>
  );
}
