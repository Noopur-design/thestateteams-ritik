import type { Role, TeamMember } from "@/lib/admin/types";

/** What each role may open is decided in components/admin/navigation.ts. These are the words for it. */
export const roles: Record<Role, { name: string; text: string }> = {
  owner: { name: "Owner", text: "Everything, with the kill switch, the settings, the team and the backup." },
  editor: { name: "Editor", text: "Dashboard, videos and all texts of the website. No enquiries, invoices or settings." },
  accounts: { name: "Accounts", text: "Enquiries, clients, quotations and invoices. Not the website." },
  viewer: { name: "Viewer", text: "Sees everything and changes nothing." },
};

export const isActiveOwner = ({ role, isActive }: TeamMember) => role === "owner" && isActive;
