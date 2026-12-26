import { InstagramIcon, LinkedInIcon, YouTubeIcon } from "@/components/icons/social";
import { Button } from "@/components/ui/Button";
import { withCaption } from "@/components/ui/withCaption";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Link } from "@/components/ui/Link";
import { getStarted, phoneLink, viewPricing, whatsappLink } from "@/content/links";
import { serviceMedia } from "@/content/media";
import { services } from "@/content/services";
import { site } from "@/content/site";

/** A link without an address is left out */
const columns: { title: string; links: [label: string, href: string][] }[] = [
  {
    title: "Pages",
    links: [
      ["Services", "/services"],
      ["How It Works", "/how-it-works"],
      ["Pricing", "/pricing"],
      ["Contact", "/get-in-touch"],
    ],
  },
  { title: "We clip", links: services.map(({ slug, name }) => [name, `/services/${slug}`]) },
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

const samples = [serviceMedia.interview.sample, serviceMedia.educational.sample, serviceMedia.livestream.sample];

const hover = "transition-colors duration-(--transition-duration-fast) md:[@media(hover:hover)]:hover:text-white";

/** The end of every page: a last call to action, all links and our name in large letters */
export function Footer() {
  return (
    <footer
      className="relative mt-auto overflow-clip rounded-t-lg bg-forest-500 text-white selection:bg-neutral-300! selection:text-forest-500!"
      data-header-theme="primary"
      // The previous and next tabs of a service page make room for it
      data-adjacent-hide-when=""
    >
      <div className="container-sm grid items-center gap-x-fluid-xl gap-y-fluid-lg pt-fluid-xl pb-fluid-lg md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex flex-col items-start gap-fluid-sm">
          <h2 className="heading-title max-w-[15ch] text-balance">{withCaption("Your next video is already *recorded*.", "green")}</h2>
          <div className="mt-2 flex flex-wrap gap-2.5">
            <Button href={getStarted.href} variant="slate">
              {getStarted.label}
            </Button>
            <Button href={viewPricing.href} variant="white">
              {viewPricing.label}
            </Button>
          </div>
        </div>
        <div className="flex max-md:hidden" aria-hidden="true">
          {samples.map((video, i) => (
            <div
              key={video.src}
              className="aspect-9/16 w-[10vw] max-w-48 overflow-hidden rounded-md shadow-[0_18px_50px_rgba(6,25,26,0.45)] not-first:-ml-[2vw]"
              style={{ rotate: `${(i - 1) * 6}deg`, translate: `0 ${i === 1 ? 0 : 8}%`, zIndex: i === 1 ? 1 : 0 }}
            >
              <InlineVideo video={video} />
            </div>
          ))}
        </div>
      </div>

      <div className="container-sm">
        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-x-gutter gap-y-fluid-md border-t border-white/15 pt-fluid-md md:grid-cols-[minmax(0,4fr)_repeat(3,minmax(0,2fr))]"
        >
          <p className="heading-xs max-w-[28ch] text-pretty text-forest-200 max-md:col-span-2">{site.description}</p>
          {columns.map(({ title, links }) => (
            <div key={title}>
              <h3 className="text-md-medium mb-3">{title}</h3>
              <ul className="flex list-none flex-col gap-0.5 p-0">
                {links
                  .filter(([, href]) => href)
                  .map(([label, href]) => (
                    <li key={label}>
                      <Link href={href} className={`text-md inline-block py-1 text-forest-200 ${hover}`}>
                        {label}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="text-sm mt-fluid-md flex flex-wrap items-center gap-x-6 gap-y-2 font-normal text-forest-200">
          <p className="max-sm:w-full sm:mr-auto">
            © {new Date().getFullYear()} {site.name}
          </p>
          <Link href="/privacy" className={`py-1 ${hover}`}>
            Privacy
          </Link>
          <Link href="/terms" className={`py-1 ${hover}`}>
            Terms
          </Link>
          <button type="button" data-consent-preferences="" className={`cursor-pointer py-1 ${hover}`}>
            Cookies
          </button>
          {social.map(({ name, href, Icon }) => (
            <Link key={name} href={href} className={hover}>
              <Icon className="size-7" aria-hidden="true" />
              <span className="sr-only">{name}</span>
            </Link>
          ))}
        </div>
      </div>
      <p className="mt-fluid-sm -mb-[4vw] text-center text-[19vw] leading-none font-bold tracking-[-0.055em] text-white/7 select-none" aria-hidden="true">
        {site.name}
      </p>
    </footer>
  );
}
