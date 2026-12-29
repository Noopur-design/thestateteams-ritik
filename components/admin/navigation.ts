import {
  Building2,
  Clapperboard,
  FileText,
  History,
  Inbox,
  LayoutDashboard,
  MessageCircleQuestion,
  Newspaper,
  PanelsTopLeft,
  Power,
  Quote,
  ReceiptIndianRupee,
  Search,
  Settings,
  SquarePlay,
  Tags,
  Type,
  Upload,
  Users,
  type LucideIcon,
} from "lucide-react";
import { canOpen } from "@/lib/admin/policy";
import type { Area, Role } from "@/lib/admin/types";

export { canOpen };
export type { Area };
export type AdminLink = { href: string; label: string; icon: LucideIcon; area: Area };

export const groups: { title: string; links: AdminLink[] }[] = [
  { title: "", links: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, area: "site" }] },
  {
    title: "Videos",
    links: [
      { href: "/admin/videos", label: "Website videos", icon: Clapperboard, area: "site" },
      { href: "/admin/uploads", label: "Uploads", icon: Upload, area: "site" },
      { href: "/admin/portfolio", label: "Portfolio", icon: SquarePlay, area: "site" },
    ],
  },
  {
    title: "Website",
    links: [
      { href: "/admin/pages", label: "Pages and text", icon: Type, area: "site" },
      { href: "/admin/services", label: "Services", icon: PanelsTopLeft, area: "site" },
      { href: "/admin/prices", label: "Prices", icon: Tags, area: "site" },
      { href: "/admin/questions", label: "Questions", icon: MessageCircleQuestion, area: "site" },
      { href: "/admin/blog", label: "Blog", icon: Newspaper, area: "site" },
      { href: "/admin/reviews", label: "Reviews", icon: Quote, area: "site" },
      { href: "/admin/search", label: "Search results", icon: Search, area: "site" },
    ],
  },
  {
    title: "Business",
    links: [
      { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, area: "office" },
      { href: "/admin/clients", label: "Clients", icon: Building2, area: "office" },
      { href: "/admin/quotations", label: "Quotations", icon: FileText, area: "office" },
      { href: "/admin/invoices", label: "Invoices", icon: ReceiptIndianRupee, area: "office" },
    ],
  },
  {
    title: "System",
    links: [
      { href: "/admin/kill-switch", label: "Kill switch", icon: Power, area: "system" },
      { href: "/admin/settings", label: "Settings", icon: Settings, area: "system" },
      { href: "/admin/team", label: "Team", icon: Users, area: "system" },
      { href: "/admin/history", label: "History and backup", icon: History, area: "system" },
    ],
  },
];

/** Where an account starts: accountants have no dashboard of the site */
export const startOf = (role: Role) => (role === "accounts" ? "/admin/invoices" : "/admin");
export const linkFor = (pathname: string) =>
  groups
    .flatMap(({ links }) => links)
    .filter(({ href }) => pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`)))
    .at(-1);
