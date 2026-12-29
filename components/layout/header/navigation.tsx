import type { ReactNode } from "react";
import { NamedIcon } from "@/components/ui/NamedIcon";
import { linksOf } from "@/lib/cms/links";
import { videoAt } from "@/lib/cms/places";
import type { SiteDoc } from "@/lib/cms/types";
import { toVideo } from "@/lib/cms/video";

export type MenuLink = {
  href: string;
  label: string;
  icon: ReactNode;
  description?: string;
  badge?: string;
  /** The address of a picture that stands next to the links */
  image?: string;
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

const pictureOf = ({ media, places }: SiteDoc, place: string) => {
  const item = media.find(({ id }) => id === videoAt(places, place));
  return item && toVideo(item).poster;
};

/** Smaller links under the menu on phones. On a computer they are in the footer. */
export const moreLinks = [
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/faq", label: "Questions" },
];

/** Everything in the top menu */
export const navigationOf = (site: SiteDoc): MenuItem[] => {
  const { allServices } = linksOf(site);
  return [
    { href: "/", label: "Home" },
    {
      href: allServices.href,
      label: "Services",
      viewAll: allServices.label,
      dropdown: {
        groups: [
          {
            links: site.services
              .filter(({ isHidden }) => !isHidden)
              .map(({ slug, name, text, icon }) => ({
                href: `/services/${slug}`,
                label: name,
                description: text,
                icon: <NamedIcon name={icon} className="z-2 size-[1.4875rem]" />,
                image: pictureOf(site, `menu.${slug}`),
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
};
