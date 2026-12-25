import clsx from "clsx";
import { InstagramIcon, LinkedInIcon, YouTubeIcon } from "@/components/icons/social";
import { Button } from "@/components/ui/Button";
import { Link } from "@/components/ui/Link";
import { contactTeam, getStarted } from "@/content/links";
import { customPlan, plans } from "@/content/pricing";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { getImage } from "@/lib/images";
import { Logo } from "../header/Logo";
import { CursorMagic } from "./CursorMagic";
import { FooterTextures } from "./FooterTextures";

/** A link without an address shows "coming soon" */
const columns: { title: string; href: string; links: [label: string, href: string][] }[] = [
  {
    title: "Explore",
    href: "/",
    links: [
      ["Home", "/"],
      ["Services", "/services"],
      ["How It Works", "/how-it-works"],
      ["Pricing", "/pricing"],
      ["Contact", "/get-in-touch"],
    ],
  },
  { title: "Services", href: "/services", links: services.map(({ slug, title }) => [title, `/services/${slug}`]) },
  { title: "Pricing", href: "/pricing", links: [...plans, customPlan].map(({ id, name, clips }) => [`${name}: ${clips} clips`, `/pricing#${id}`]) },
  {
    title: "Contact",
    href: "/get-in-touch",
    links: [
      [site.contact.email || "Email", site.contact.email && `mailto:${site.contact.email}`],
      [site.contact.phone || "Phone", site.contact.phone && `tel:${site.contact.phone.replace(/[^+\d]/g, "")}`],
      [getStarted.label, getStarted.href],
      ["Privacy Policy", "/privacy"],
      ["Terms & Conditions", "/terms"],
    ],
  },
];

const social = [
  { name: "Instagram", href: site.social.instagram, Icon: InstagramIcon },
  { name: "YouTube", href: site.social.youtube, Icon: YouTubeIcon },
  { name: "LinkedIn", href: site.social.linkedin, Icon: LinkedInIcon },
];

const textures = ["1787780537-prefooter-texture-2-6d516b.webp", "1787836834-prefooter-texture-2-3aa67e.webp", "1787779991-prefooter-texture-3-7fde12.webp"];

const line = "text-md inline-flex items-center gap-1 text-forest-300 max-md:py-0.5 md:py-1";
const lineHover = "transition-colors duration-(--transition-duration) ease-in-out hover:text-forest-500";
const iconBox =
  "relative isolate inline-flex items-center justify-center w-12 h-12 p-2 no-underline before:content-[''] before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:bg-neutral-300 before:rounded-sm";
const iconBoxHover =
  "before:origin-center before:transform-gpu before:transition-[transform,scale,background-color] motion-safe:before:duration-[var(--transition-duration)] before:ease-bounce motion-safe:md:[@media(hover:hover)]:hover:before:scale-110 md:[@media(hover:hover)]:hover:before:bg-neutral-500";

/** The end of every page: a last call to action and the footer */
export function Footer() {
  return (
    <div
      className="reveal-section white relative bg-forest-500"
      data-header-theme="primary"
      data-scroll=""
      data-scroll-css-progress=""
      data-scroll-offset="0,40%"
      data-scroll-position="start,start"
    >
      <div className="relative">
        <section className="white:text-white relative z-5 selection:bg-neutral-300! selection:text-forest-500!">
          <CursorMagic>
            <h2 className="heading-xl max-w-[20ch]">Ready to Turn Your Long Videos Into More Content?</h2>
            <p className="heading-xs max-w-[44ch]">Let {site.name} handle your short-form content production while you focus on creating.</p>
            <div data-cursor-magic-cta="" className="flex flex-wrap justify-center gap-2.5">
              <Button href={getStarted.href} variant="slate">
                <span>{getStarted.label}</span>
              </Button>
              <Button href={contactTeam.href} variant="white">
                <span>{contactTeam.label}</span>
              </Button>
            </div>
          </CursorMagic>
        </section>
        <div className="relative">
          <FooterTextures images={textures.map((name) => getImage(name))} />
          <footer className="container-sm relative z-5 py-grid-column">
            <div className="white grid gap-gutter rounded-lg bg-white max-sm:px-unit-md max-sm:py-fluid-lg sm:grid-cols-14 sm:py-fluid-xl">
              <div className="sm:col-start-2 sm:col-end-14">
                <div className="flex flex-col gap-fluid-2xl">
                  <FooterMenu />
                  <FooterBar />
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

const FooterMenu = () => (
  <nav className="grid grid-cols-2 gap-x-gutter gap-y-fluid-xl md:grid-cols-4" aria-label="Footer">
    {columns.map(({ title, href, links }) => (
      <div key={title} className="flex flex-col gap-fluid-sm">
        <h3 id={`footer-${title.toLowerCase()}`} className="text-md-medium">
          <Link href={href}>
            <span>{title}</span>
          </Link>
        </h3>
        <ul className="flex flex-col" aria-labelledby={`footer-${title.toLowerCase()}`}>
          {links.map(([label, to]) => (
            <li key={label}>
              {to ? (
                <Link href={to} className={clsx(line, lineHover)}>
                  {label}
                </Link>
              ) : (
                <span className={line}>{label}: coming soon</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    ))}
  </nav>
);

const FooterBar = () => (
  <div className="grid items-end gap-x-gutter max-sm:gap-y-5.5 sm:grid-cols-2 sm:gap-y-fluid-md">
    <div className="flex flex-col items-start gap-fluid-xs max-md:col-span-2 max-sm:order-1 max-sm:col-span-1 max-sm:mb-fluid-sm">
      <Link href="/" aria-label={`${site.name} home`}>
        <Logo />
      </Link>
      <p className="text-md max-w-[36ch] text-pretty text-forest-300">{site.description}</p>
    </div>
    <div className="flex gap-x-gutter max-md:col-span-2 max-sm:order-2 max-sm:col-span-1 max-sm:flex-col max-sm:gap-y-5.5 sm:items-end sm:justify-between">
      <div className="sm:ml-auto">
        <ul className="flex gap-1.5 sm:flex-col sm:justify-self-end">
          {social.map(({ name, href, Icon }) => (
            <li key={name}>
              {href ? (
                <a href={href} target="_blank" rel="noopener noreferrer" className={clsx(iconBox, iconBoxHover)}>
                  <Icon className="w-full" aria-hidden="true" />
                  <span className="sr-only">{name}</span>
                </a>
              ) : (
                <span className={iconBox} title={`${name}: coming soon`}>
                  <Icon className="w-full opacity-50" aria-hidden="true" />
                  <span className="sr-only">{name}: coming soon</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
    <div className="h-px bg-forest-300/20 max-sm:order-4 sm:col-span-2" />
    <p className="text-sm font-normal text-forest-500 max-sm:order-5 max-sm:text-center">
      © {new Date().getFullYear()} {site.name}. All rights reserved
    </p>
    <div className="text-sm flex font-normal text-forest-500 max-sm:order-3 sm:items-center sm:justify-end">
      <button type="button" data-consent-preferences="" className="cursor-pointer">
        Cookie Settings
      </button>
    </div>
  </div>
);
