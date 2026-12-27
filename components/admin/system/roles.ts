import type { Member } from "@/components/admin/account/TeamList";
import type { Role } from "@/lib/admin/types";

/** What each role may open is decided in lib/admin/policy.ts. These are the words for it. */
export const roles: Record<Role, { name: string; text: string }> = {
  owner: { name: "Owner", text: "Everything, with the kill switch, the settings, the team and the backup." },
  editor: { name: "Editor", text: "Dashboard, videos and all texts of the website. No enquiries, invoices or settings." },
  accounts: { name: "Accounts", text: "Enquiries, clients, quotations and invoices. Not the website." },
  viewer: { name: "Viewer", text: "Sees everything and changes nothing." },
};

/** Somebody who has not opened the invitation yet cannot log in, so they do not count */
export const isActiveOwner = ({ role, isActive, hasPassword }: Member) => role === "owner" && isActive && hasPassword !== false;
