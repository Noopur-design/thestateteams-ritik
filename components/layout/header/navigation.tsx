import type { ReactNode } from "react";
import { allServices } from "@/content/links";
import { services } from "@/content/services";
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

/** Everything in the top menu */
export const navigation: MenuItem[] = [
  { href: "/", label: "Home" },
  {
    href: allServices.href,
    label: "Services",
    viewAll: allServices.label,
    dropdown: {
      groups: [
        {
          links: services.map(({ slug, name, text, icon: Icon, media }) => ({
            href: `/services/${slug}`,
            label: name,
            description: text,
            icon: <Icon className="z-2 size-[1.4875rem]" strokeWidth={1.75} aria-hidden="true" />,
            image: { src: media.poster ?? "", alt: "", width: media.width, height: media.height },
          })),
        },
      ],
    },
  },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/get-in-touch", label: "Contact" },
];
