import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getPanelState } from "@/lib/server/auth/panel-state";

export const metadata: Metadata = { title: "ClipBomber panel", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell panel={await getPanelState()}>{children}</AdminShell>;
}
