import {
  Bell,
  BookOpen,
  Briefcase,
  Captions,
  Cpu,
  Files,
  Film,
  GraduationCap,
  LayoutDashboard,
  LayoutList,
  LayoutTemplate,
  Lightbulb,
  Megaphone,
  Newspaper,
  Scissors,
  ShoppingBag,
  Smartphone,
  Trophy,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { BlogIcon, RioIcon } from "@/components/icons/brand";
import { getImage } from "@/lib/images";
import type { ImageData } from "@/lib/types";

export type MenuLink = {
  href: string;
  label: string;
  icon: ReactNode;
  description?: string;
  badge?: string;
  image?: ImageData;
};
export type MenuTile = { href: string; label: string; description: string; color?: string };
export type MenuItem = {
  href: string;
  label: string;
  /** Opens below the item. `groups` have a title only when there are several. */
  dropdown?: { groups: { title?: string; links: MenuLink[] }[]; tiles?: MenuTile[] };
  /** Button under the links in the mobile menu */
  viewAll?: string;
};

const icon = (Icon: LucideIcon | ComponentType<SVGProps<SVGSVGElement>>) => <Icon className="z-2 size-[1.4875rem]" strokeWidth={1.75} aria-hidden="true" />;

/** Everything in the top menu */
export const navigation: MenuItem[] = [
  {
    href: "/products",
    label: "Products",
    viewAll: "All products",
    dropdown: {
      groups: [
        {
          links: [
            {
              href: "/products/rio",
              label: "Rio, the AI Editor",
              description: "Your AI video editing assistant.",
              icon: icon(RioIcon),
              image: getImage("1793324992-01-rio-thumbnail.webp"),
            },
            {
              href: "/products/creation-studio",
              label: "Creation Studio",
              description: "Cut, design, caption, export.",
              icon: icon(Film),
              image: getImage("1792621495-02-creation-studio-thumbnail.webp"),
            },
            {
              href: "/products/brand-hub",
              label: "Brand Hub",
              description: "Define the brand once. Create on it everywhere.",
              icon: icon(LayoutDashboard),
              image: getImage("1792622882-04-brand-hub-thumbnail.webp"),
            },
            {
              href: "/products/collaboration",
              label: "Collaboration",
              description: "Review where you create.",
              icon: icon(Users),
              image: getImage("1792622475-03-collaboration-thumbnail.webp"),
            },
            {
              href: "/products/captions",
              label: "Captions",
              description: "On-brand captions, automatically.",
              icon: icon(Captions),
              image: getImage("1793398427-chatgpt-image-oct-30-2026-03_13_28-pm.webp"),
            },
            {
              href: "/products/branded-templates",
              label: "Branded Templates",
              description: "Design once. Fill forever.",
              icon: icon(LayoutList),
              image: getImage("1792624800-07-branded-templates-thumbnail.webp"),
            },
            {
              href: "/products/media-hub",
              label: "Media Hub",
              badge: "New",
              description: "Your footage, organized and ready.",
              icon: icon(Files),
              image: getImage("1792624286-05-media-hub-thumbnail.webp"),
            },
          ],
        },
      ],
    },
  },
  {
    href: "/solutions",
    label: "Solutions",
    viewAll: "All solutions",
    dropdown: {
      groups: [
        {
          title: "Use cases",
          links: [
            { href: "/solutions/real-time-content", label: "Real-Time Content", icon: icon(Zap) },
            { href: "/solutions/podcast-interview-webinar-clips", label: "Podcast, Interview & Webinar Clips", icon: icon(Scissors) },
            { href: "/solutions/vertical-video", label: "Vertical Video", icon: icon(Smartphone) },
            { href: "/solutions/branded-social-graphics", label: "Branded Social Graphics", icon: icon(LayoutTemplate) },
            { href: "/solutions/paid-social-ads", label: "Paid Social Ads", icon: icon(Megaphone) },
          ],
        },
        {
          title: "Industries",
          links: [
            { href: "/solutions/sports", label: "Sports", icon: icon(Trophy) },
            { href: "/solutions/media", label: "Media & Publishers", icon: icon(Newspaper) },
            { href: "/solutions/b2b-tech", label: "B2B Tech", icon: icon(Cpu) },
            { href: "/solutions/higher-education", label: "Higher Education", icon: icon(GraduationCap) },
            { href: "/solutions/agencies", label: "Agencies", icon: icon(Briefcase) },
            { href: "/solutions/consumer-brands", label: "Consumer Brands", icon: icon(ShoppingBag) },
          ],
        },
      ],
    },
  },
  { href: "/customers", label: "Customers" },
  {
    href: "/resources",
    label: "Resources",
    dropdown: {
      groups: [
        {
          links: [
            { href: "/resources", label: "Blog", icon: icon(BlogIcon) },
            { href: "/resources/category/customer-stories", label: "Customer Stories", icon: icon(BookOpen) },
            { href: "/resources/category/product-updates", label: "Product Updates", icon: icon(Bell) },
            { href: "/resources/category/tips", label: "Tips", icon: icon(Lightbulb) },
          ],
        },
      ],
      tiles: [
        { href: "/whats-new", label: "What’s New", description: "The latest features, improvements and bug fixes", color: "#C88AFA" },
        {
          href: "/events",
          label: "The Social Social Club",
          description: "Our community for social media pros: IRL meetups and online events, hosted by Slate.",
          color: "#2796F1",
        },
        {
          href: "https://support.slateteams.com/",
          label: "Help Center",
          description: "Get answers, explore helpful resources, and learn how to make the most of Slate.",
        },
      ],
    },
  },
  { href: "/pricing", label: "Pricing" },
];
