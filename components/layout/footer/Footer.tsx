"use client";

import clsx from "clsx";
import { useLinks, useSite } from "@/components/cms/SiteProvider";
import { InstagramIcon, LinkedInIcon, YouTubeIcon } from "@/components/icons/social";
import { OfficeDetails } from "@/components/ui/OfficeDetails";
import { Link } from "@/components/ui/Link";
import { FooterCall } from "./FooterCall";

const hover = "transition-colors duration-(--transition-duration-fast) md:[@media(hover:hover)]:hover:text-white";

/** Where the columns stand: on phones the contact links get a row of their own, so that an email address fits */
const places = ["", "md:min-w-0", "max-sm:col-span-2"];

/** The end of every page: a last call to action, all links and our name in large letters */
/** "ClipBomber" fills the line. A longer name gets smaller, and capitals take more room. */
const nameSize = (name: string) => Math.min(20.2, 218 / Math.max(1, name.length + 0.4 * (name.match(/\p{Lu}/gu)?.length ?? 0)));

export function Footer() {
  const site = useSite();
  const { phoneLink, whatsappLink } = useLinks();

  /** A link without an address is left out */
  const columns: { title: string; links: [label: string, href: string][] }[] = [
    {
      title: "Pages",
      links: [
        ["Services", "/services"],
        ["Portfolio", "/portfolio"],
        ["How It Works", "/how-it-works"],
        ["Pricing", "/pricing"],
        ["About", "/about"],
        ["Blog", "/blog"],
        ["Questions", "/faq"],
        ["Contact", "/get-in-touch"],
      ],
    },
    { title: "We clip", links: site.services.filter(({ isHidden }) => !isHidden).map(({ slug, name }) => [name, `/services/${slug}`]) },
    {
      title: "Talk to us",
      links: [
        ["WhatsApp", whatsappLink()],
        [site.contact.phone, phoneLink],
        [site.contact.email, site.contact.email && `mailto:${site.contact.email}`],
        // With nothing else to offer, the column still leads somewhere
        ...(whatsappLink() || phoneLink || site.contact.email ? [] : ([["Send a message", "/get-in-touch"]] as [string, string][])),
      ],
    },
  ];
  const social = [
    { name: "Instagram", href: site.social.instagram, Icon: InstagramIcon },
    { name: "YouTube", href: site.social.youtube, Icon: YouTubeIcon },
    { name: "LinkedIn", href: site.social.linkedin, Icon: LinkedInIcon },
  ].filter(({ href }) => href);

  return (
    <footer
      className="relative mt-auto overflow-clip rounded-t-lg bg-ink-500 text-white selection:bg-neutral-300! selection:text-ink-500!"
      data-header-theme="primary"
    >
      <div className="container-sm pt-fluid-xl">
        <FooterCall />
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-gutter gap-y-fluid-sm sm:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,3fr)]">
          {columns.map(({ title, links }, i) => (
            <div key={title} className={places[i]}>
              <h3 className="text-md-medium mb-1.5">{title}</h3>
              <ul className={clsx("list-none p-0", i === 1 && "sm:columns-2 sm:gap-x-gutter")}>
                {links
                  .filter(([, href]) => href)
                  .map(([label, href]) => (
                    <li key={label} className="break-inside-avoid">
                      <Link href={href} className={`text-md block py-2 wrap-anywhere text-ink-200 max-md:py-2.5 ${hover}`}>
                        {label}
                      </Link>
                    </li>
                  ))}
              </ul>
              {i === 2 && <OfficeDetails className="text-md mt-2 font-normal text-ink-200" />}
            </div>
          ))}
        </nav>
        {/* Our name over the full width. The size is measured in hundredths of that width. */}
        <div className="@container mt-fluid-lg" aria-hidden="true">
          <p
            style={{ fontSize: `${nameSize(site.name)}cqi` }}
            className="-ml-[0.66cqi] leading-none font-bold tracking-[-0.055em] whitespace-nowrap text-accent select-none"
          >
            {site.name}
          </p>
        </div>
        {/* Below 1000 px the WhatsApp button floats over the right end of this row, so everything stays on the left */}
        <div className="text-sm mt-fluid-md flex flex-wrap items-center gap-x-6 border-t border-white/15 py-2 pr-14 font-normal text-ink-200 max-xs:gap-x-3.5 md:pr-0">
          <p className="py-2.5 max-sm:-mb-3 max-sm:basis-full md:mr-auto">
            © {new Date().getFullYear()} {site.name}
          </p>
          <Link href="/privacy" className={`py-3 ${hover}`}>
            Privacy
          </Link>
          <Link href="/terms" className={`py-3 ${hover}`}>
            Terms
          </Link>
          <Link href="/refund-policy" className={`py-3 ${hover}`}>
            Refunds
          </Link>
          <button type="button" data-consent-preferences="" className={`cursor-pointer py-3 ${hover}`}>
            Cookies
          </button>
          {social.map(({ name, href, Icon }) => (
            <Link key={name} href={href} className={`p-2 ${hover}`}>
              <Icon className="size-7" aria-hidden="true" />
              <span className="sr-only">{name}</span>
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
