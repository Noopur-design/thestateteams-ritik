import { SquareArrowOutUpRight } from "lucide-react";
import { CreditsLogo } from "@/components/icons/credits";
import { InstagramIcon, LinkedInIcon, YouTubeIcon } from "@/components/icons/social";
import { AppStoreBadge, GooglePlayBadge } from "@/components/icons/store-badges";
import { Button } from "@/components/ui/Button";
import { Link } from "@/components/ui/Link";
import { getImage } from "@/lib/images";
import { CursorMagic } from "./CursorMagic";
import { FooterTextures } from "./FooterTextures";

const columns = [
  {
    title: "Products",
    href: "/products",
    links: [
      ["Rio", "/products/rio"],
      ["Creation Studio", "/products/creation-studio"],
      ["Brand Hub", "/products/brand-hub"],
      ["Branded Templates", "/products/branded-templates"],
      ["Captions", "/products/captions"],
      ["Media Hub", "/products/media-hub"],
      ["Collaboration", "/products/collaboration"],
    ],
  },
  {
    title: "Solutions",
    href: "/solutions",
    links: [
      ["Real-Time Content", "/solutions/real-time-content"],
      ["Podcast, Interview & Webinar Clips", "/solutions/podcast-interview-webinar-clips"],
      ["Branded Social Graphics", "/solutions/branded-social-graphics"],
      ["Paid Social Ads", "/solutions/paid-social-ads"],
      ["Vertical Video", "/solutions/vertical-video"],
      ["Sports", "/solutions/sports"],
      ["Media & Publishers", "/solutions/media"],
      ["Agencies", "/solutions/agencies"],
      ["Consumer Brands", "/solutions/consumer-brands"],
      ["B2B Tech", "/solutions/b2b-tech"],
      ["Higher Education", "/solutions/higher-education"],
    ],
  },
  {
    title: "Resources",
    href: "/resources",
    links: [
      ["Blog", "/resources"],
      ["Product Updates", "/resources/category/product-updates"],
      ["What's New", "/whats-new"],
      ["Help Center", "https://support.slateteams.com/en/"],
      ["Events", "/events"],
    ],
  },
  {
    title: "Company",
    href: "/careers",
    links: [
      ["Careers", "/careers"],
      ["Get in Touch", "/get-in-touch"],
      ["Privacy Policy", "/privacy"],
      ["Terms of Service", "/terms"],
    ],
  },
];

const social = [
  { name: "Instagram", href: "https://www.instagram.com/slate.teams/", Icon: InstagramIcon },
  { name: "YouTube", href: "https://www.youtube.com/channel/UCwarhujCc6f4sIGERlF6ndA", Icon: YouTubeIcon },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/slate-teams/", Icon: LinkedInIcon },
];

const textures = ["1787780537-prefooter-texture-2-6d516b.webp", "1787836834-prefooter-texture-2-3aa67e.webp", "1787779991-prefooter-texture-3-7fde12.webp"];

const linkClass =
  "text-md inline-flex items-center gap-1 text-forest-300 transition-colors duration-(--transition-duration) ease-in-out hover:text-forest-500 max-md:py-0.5 md:py-1";
const newTab = { target: "_blank", rel: "noopener noreferrer" };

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
            <h2 className="heading-xl max-w-[16ch]">Your next post is just a click away.</h2>
            <p className="heading-xs max-w-[44ch]">Try Slate for free and see how quickly your team can go from idea to publish.</p>
            <div data-cursor-magic-cta="">
              <Button href="https://app.slateteams.com/onboarding" variant="slate">
                <span>Start for free</span>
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
            <li key={to}>
              {to.startsWith("/") ? (
                <Link href={to} className={linkClass}>
                  {label}
                </Link>
              ) : (
                <a href={to} target="_blank" rel="noopener" className={linkClass}>
                  {label}
                  <SquareArrowOutUpRight className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                </a>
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
    <div className="flex flex-wrap gap-2 max-md:col-span-2 max-sm:order-1 max-sm:col-span-1 max-sm:mb-fluid-sm">
      <a href="https://play.google.com/store/apps/details?id=com.slatedigitalinc.slate" {...newTab}>
        <GooglePlayBadge className="h-12 w-auto" aria-label="Get it on Google Play" />
      </a>
      <a href="https://apps.apple.com/us/app/slate-video-photo-editor/id1466527563" {...newTab}>
        <AppStoreBadge className="h-12 w-auto" aria-label="Download on the App Store" />
      </a>
    </div>
    <div className="flex gap-x-gutter max-md:col-span-2 max-sm:order-2 max-sm:col-span-1 max-sm:flex-col max-sm:gap-y-5.5 sm:items-end sm:justify-between">
      <div className="sm:ml-auto">
        <ul className="flex gap-1.5 sm:flex-col sm:justify-self-end">
          {social.map(({ name, href, Icon }) => (
            <li key={name}>
              <a
                href={href}
                {...newTab}
                className="relative isolate inline-flex items-center justify-center w-12 h-12 p-2 no-underline before:content-[''] before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:bg-neutral-300 before:rounded-sm before:origin-center before:transform-gpu before:transition-[transform,scale,background-color] motion-safe:before:duration-[var(--transition-duration)] before:ease-bounce motion-safe:md:[@media(hover:hover)]:hover:before:scale-110 md:[@media(hover:hover)]:hover:before:bg-neutral-500"
              >
                <Icon className="w-full" aria-hidden="true" />
                <span className="sr-only">{name}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
    <div className="h-px bg-forest-300/20 max-sm:order-4 sm:col-span-2" />
    <p className="text-sm font-normal text-forest-500 max-sm:order-5 max-sm:text-center">© Slate 2026. All rights reserved</p>
    <div className="text-sm flex gap-x-10 font-normal text-forest-500 max-sm:order-3 max-sm:justify-between sm:items-center sm:justify-end">
      <button type="button" data-consent-preferences="" className="cursor-pointer">
        Cookie Settings
      </button>
      <p>
        <a href="https://www.koki-kiko.com/" {...newTab} className="group relative inline-block">
          <span className="group-hover:opacity-0">Credits</span>
          <span className="pointer-events-none absolute right-0 bottom-0 h-[30px] w-[48px] opacity-0 group-hover:opacity-100" aria-hidden="true">
            <CreditsLogo className="size-full [&_path]:fill-current" />
          </span>
        </a>
      </p>
    </div>
  </div>
);
